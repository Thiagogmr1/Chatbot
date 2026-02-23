"use client";

import React, { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Pergunta } from "types/legacy";
import { useEffect } from "react";
import api from "../services/api";
import { USE_MOCKS } from "../config/appConfig";
import { mockEmAtendimento } from "../mocks/mockEmAtendimento";
import { mockAtendimentosFinalizados } from "../mocks/mockFinalizados";
import useAuth from "../hooks/useAuth";
import { chatSocket } from "../features/chat/chat.socket";

import { socketStore } from "../stores/SocketStore";
import { observer } from "mobx-react-lite";

interface AtendimentoContextType {
  emAtendimento: Pergunta[];
  setEmAtendimento: React.Dispatch<React.SetStateAction<Pergunta[]>>;
  atendimentosFinalizados: Pergunta[];
  setAtendimentosFinalizados: React.Dispatch<React.SetStateAction<Pergunta[]>>;
  handleFinalizarAtendimento: (pergunta: Pergunta) => void;
}

const AtendimentoContext = createContext<AtendimentoContextType | undefined>(undefined);

export const AtendimentoProvider = observer(({ children }: { children: ReactNode }) => {
  // Inicializa os estados como arrays vazios, sem usar o localStorage
  const [emAtendimento, setEmAtendimento] = useState<Pergunta[]>([]);
  const [atendimentosFinalizados, setAtendimentosFinalizados] = useState<Pergunta[]>([]);

  const { auth } = useAuth();
  const token = auth?.token;

  // Função para popular atendimentos
  useEffect(() => {
    if (USE_MOCKS) {
      setEmAtendimento(mockEmAtendimento);
      return;
    }

    if (!token) return;

    const fetchTicketsEmAtendimento = async () => {
      try {
        const response = await api.get("/tickets/list");
  
        // Filtra apenas tickets que estão em andamento
        const tickets = response.data.data;
        const ticketsOngoing = tickets.filter((t: Pergunta) => t.status === "ONGOING");
        setEmAtendimento(ticketsOngoing);

      } catch (err) {
        console.error("Erro ao buscar tickets em atendimento:", err);
      }
    };
  
    fetchTicketsEmAtendimento();
  }, [token]);

  // Buscar tickets finalizados do backend
  useEffect(() => {
    if (USE_MOCKS) {
      setAtendimentosFinalizados(mockAtendimentosFinalizados);
      return;
    }

    if (!token) return;

    const fetchTicketsFinalizados = async () => {
      try {
        const response = await api.get("/tickets/list");
  
        const tickets = response.data.data;
        const ticketsFinalizados = tickets.filter((t: Pergunta) => t.status === "FINISHED");
        
        // BUSCAR MENSAGENS PARA CADA TICKET
        const ticketsComMensagens = await Promise.all(
          ticketsFinalizados.map(async (ticket: Pergunta) => {
            try {
              const msgResponse = await api.get(`/tickets/${ticket.id}/messages`);
              
              const mensagens = msgResponse.data.map((msg: any) => ({
                remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
                conteudo: msg.body,
                timestamp: msg.sent_at,
              }));
              
              return {
                ...ticket,
                resposta: mensagens,
              };
            } catch (error) {
              console.error(`Erro ao buscar mensagens do ticket ${ticket.id}:`, error);
              return ticket; // Retorna sem mensagens
            }
          })
        );
        
        setAtendimentosFinalizados(ticketsComMensagens);
  
      } catch (err) {
        console.error("Erro ao buscar tickets finalizados:", err);
        // Listener para atualizar mensagens em tempo real nos tickets em atendimento
        useEffect(() => {
          if (!token) return;
          if (!socketStore.isReady) return;

          const handleHistory = (payload: any) => {
            setEmAtendimento((prev) => {
              const index = prev.findIndex(t => t.id === payload.ticket_id);
            
              const mensagens = payload.messages.map((msg: any) => ({
                remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
                conteudo: msg.body,
                timestamp: msg.sent_at,
              }));
            
              // se não existir ainda, cria placeholder
              if (index === -1) {
                return [
                  ...prev,
                  {
                    id: payload.ticket_id,
                    resposta: mensagens,
                  } as any,
                ];
              }
            
              // se existir, atualiza normal
              const updated = [...prev];
              updated[index] = { ...updated[index], resposta: mensagens };
            
              return updated;
            });
          };
      
          chatSocket.onHistory(handleHistory);
      
          return () => {
            chatSocket.off("chat:history:result", handleHistory);
          };
        }, [token, socketStore.isReady]);
      }
    };
  
    fetchTicketsFinalizados();
  }, [token]);

  // Função de finalizar atendimento
  const handleFinalizarAtendimento = async (pergunta: Pergunta) => {
    setEmAtendimento((prev) => prev.filter((p) => p.id !== pergunta.id));
  
    try {
      const msgResponse = await api.get(`/tickets/${pergunta.id}/messages`);
  
      const mensagens = msgResponse.data.map((msg: any) => ({
        remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
        conteudo: msg.body,
        timestamp: msg.sent_at,
      }));
  
      const ticketAtualizado = {
        ...pergunta,
        status: "FINISHED" as const,
        resposta: mensagens,
      };
  
      setAtendimentosFinalizados((prev) => [
        ...prev.filter(p => p.id !== pergunta.id),
        ticketAtualizado
      ]);
    } catch (error) {
      console.error("Erro ao buscar mensagens ao finalizar:", error);
    }
  };

  return (
    <AtendimentoContext.Provider
      value={{
        emAtendimento,
        setEmAtendimento,
        atendimentosFinalizados,
        setAtendimentosFinalizados,
        handleFinalizarAtendimento,
      }}
    >
      {children}
    </AtendimentoContext.Provider>
  );
});


export const useAtendimento = () => {
  const context = useContext(AtendimentoContext);
  if (!context)
    throw new Error("useAtendimento deve ser usado dentro de um AtendimentoProvider");
  return context;
};