"use client";

import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import type { Ticket } from "types/legacy";
import { useEffect } from "react";
import api from "../services/api";
import { USE_MOCKS } from "../config/appConfig";
import { mockAtendimentosFinalizados } from "../mocks/mockFinalizados";
import useAuth from "../hooks/useAuth";
import { logger } from "../utils/Logger/logger";
import { atendimentoStore } from "../stores/AtendimentoStore";

interface AtendimentoContextType {
  handleFinalizarAtendimento: (pergunta: Ticket) => void;
}

const AtendimentoContext = createContext<AtendimentoContextType | undefined>(undefined);

export const AtendimentoProvider = ({ children }: { children: ReactNode }) => {

  const { auth } = useAuth();
  const token = auth?.token;

  // Buscar tickets finalizados do backend
  useEffect(() => {
    if (USE_MOCKS) {
      atendimentoStore.setFinalizados(mockAtendimentosFinalizados);
      return;
    }

    if (!token) return;

    const fetchTicketsFinalizados = async () => {
      try {
        let allTickets: Ticket[] = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
          const response = await api.get("/tickets/list", {
            params: { page, limit: 10 }
          });

          const tickets = response.data.data;

          if (!tickets || tickets.length === 0) {
            hasMore = false;
          } else {
            allTickets = [...allTickets, ...tickets];
            page++;
          }
        }

        const ticketsFinalizados = allTickets.filter(
          (t: Ticket) => t.status === "FINISHED"
        );

        // BUSCAR MENSAGENS PARA CADA TICKET
        const ticketsComMensagens = await Promise.all(
          ticketsFinalizados.map(async (ticket: Ticket) => {
            try {
              const msgResponse = await api.get(`/tickets/${ticket.id}/messages`);
              
              const mensagens = msgResponse.data.map((msg: any) => ({
                remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
                conteudo: msg.body,
                timestamp: msg.sent_at,
              }));
              
              return {
                ...ticket,
                respostas: mensagens,
              };
            } catch (error) {
              logger.error(`Erro ao buscar mensagens do ticket ${ticket.id}:`, error);
              return ticket; // Retorna sem mensagens
            }
          })
        );

        atendimentoStore.setFinalizados(ticketsComMensagens as any);
  
      } catch (err) {
        logger.error("Erro ao buscar tickets finalizados:", err);
      }
    };
  
    fetchTicketsFinalizados();
  }, [token]);
        
  // Função de finalizar atendimento
  const handleFinalizarAtendimento = async (pergunta: Ticket) => {
    await atendimentoStore.finalizarAtendimento(pergunta.id);
  };

  return (
    <AtendimentoContext.Provider
      value={{
        handleFinalizarAtendimento,
      }}
    >
      {children}
    </AtendimentoContext.Provider>
  );
};


export const useAtendimento = () => {
  const context = useContext(AtendimentoContext);
  if (!context)
    throw new Error("useAtendimento deve ser usado dentro de um AtendimentoProvider");
  return context;
};