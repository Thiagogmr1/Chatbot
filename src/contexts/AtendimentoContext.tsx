"use client";

import React, { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Pergunta } from "types/legacy";
import axios from "axios";
import { useEffect } from "react";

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

  // Função para popular atendimentos
  useEffect(() => {
    const fetchTicketsEmAtendimento = async () => {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
      if (!token) return;
  
      try {
        const response = await axios.get("http://localhost:3001/tickets/list", {
          headers: { Authorization: `Bearer ${token}` }
        });
  
        // Filtra apenas tickets que estão em andamento
        const tickets = response.data.data;
        const ticketsOngoing = tickets.filter((t: Pergunta) => t.status === "ONGOING");
        setEmAtendimento(ticketsOngoing);

      } catch (err) {
        console.error("Erro ao buscar tickets em atendimento:", err);
      }
    };
  
    fetchTicketsEmAtendimento();
  }, []);

  // Função de finalizar atendimento
  const handleFinalizarAtendimento = (pergunta: Pergunta) => {
    setEmAtendimento((prev) => prev.filter((p) => p.id !== pergunta.id));
    setAtendimentosFinalizados((prev) =>
      prev.some((p) => p.id === pergunta.id) ? prev : [...prev, pergunta]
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