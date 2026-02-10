"use client";

import React, { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Pergunta } from "types/legacy";
import { useEffect } from "react";
import api from "../services/api";
import { USE_MOCKS } from "../config/appConfig";
import { mockEmAtendimento } from "../mocks/mockEmAtendimento";
import { mockAtendimentosFinalizados } from "../mocks/mockFinalizados";

interface AtendimentoContextType {
  emAtendimento: Pergunta[];
  setEmAtendimento: React.Dispatch<React.SetStateAction<Pergunta[]>>;
  atendimentosFinalizados: Pergunta[];
  setAtendimentosFinalizados: React.Dispatch<React.SetStateAction<Pergunta[]>>;
  handleFinalizarAtendimento: (pergunta: Pergunta) => void;
}

const AtendimentoContext = createContext<AtendimentoContextType | undefined>(undefined);

export const AtendimentoProvider = ({ children }: { children: ReactNode }) => {
  // Inicializa os estados como arrays vazios, sem usar o localStorage
  const [emAtendimento, setEmAtendimento] = useState<Pergunta[]>([]);
  const [atendimentosFinalizados, setAtendimentosFinalizados] = useState<Pergunta[]>([]);

  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    setToken(user?.token || null);
  }, []);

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
      }
    };
  
    fetchTicketsFinalizados();
  }, []);

  // Função de finalizar atendimento
  const handleFinalizarAtendimento = (pergunta: Pergunta) => {    
    setEmAtendimento((prev) => prev.filter((p) => p.id !== pergunta.id));
    
    // GARANTIR que as mensagens são preservadas
    const ticketComMensagens = {
      ...pergunta,
      status: "FINISHED" as const,
      resposta: pergunta.resposta || [], // Preservar array de mensagens
    };
    
    setAtendimentosFinalizados((prev) =>
      prev.some((p) => p.id === pergunta.id) 
        ? prev 
        : [...prev, ticketComMensagens]
    );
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
};

export const useAtendimento = () => {
  const context = useContext(AtendimentoContext);
  if (!context)
    throw new Error("useAtendimento deve ser usado dentro de um AtendimentoProvider");
  return context;
};