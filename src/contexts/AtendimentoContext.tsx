// src/contexts/AtendimentoContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { Pergunta } from "types/legacy";

interface AtendimentoContextType {
  emAtendimento: Pergunta[];
  setEmAtendimento: React.Dispatch<React.SetStateAction<Pergunta[]>>;
  atendimentosFinalizados: Pergunta[];
  setAtendimentosFinalizados: React.Dispatch<React.SetStateAction<Pergunta[]>>;
  handleFinalizarAtendimento: (pergunta: Pergunta) => void;
}

const AtendimentoContext = createContext<AtendimentoContextType | undefined>(undefined);

const LS_EM_ATENDIMENTO = "emAtendimento_v1";
const LS_FINALIZADOS = "atendimentosFinalizados_v1";

export const AtendimentoProvider = ({ children } : { children : ReactNode }) => {
  const [emAtendimento, setEmAtendimento] = useState<Pergunta[]>(() => {
    try {
      const raw = localStorage.getItem(LS_EM_ATENDIMENTO);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [atendimentosFinalizados, setAtendimentosFinalizados] = useState<Pergunta[]>(() => {
    try {
      const raw = localStorage.getItem(LS_FINALIZADOS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Persistência
  // useEffect(() => { localStorage.setItem(LS_EM_ATENDIMENTO, JSON.stringify(emAtendimento)); }, [emAtendimento]);
  // useEffect(() => { localStorage.setItem(LS_FINALIZADOS, JSON.stringify(atendimentosFinalizados)); }, [atendimentosFinalizados]);

  const handleFinalizarAtendimento = (pergunta: Pergunta) => {
    setEmAtendimento(prev => prev.filter(p => p.id !== pergunta.id));
    setAtendimentosFinalizados(prev => prev.some(p => p.id === pergunta.id) ? prev : [...prev, pergunta]);
  };

  return (
    <AtendimentoContext.Provider value={{ emAtendimento, setEmAtendimento, atendimentosFinalizados, setAtendimentosFinalizados, handleFinalizarAtendimento }}>
      {children}
    </AtendimentoContext.Provider>
  );
};

export const useAtendimento = () => {
  const context = useContext(AtendimentoContext);
  if (!context) throw new Error("useAtendimento deve ser usado dentro de um AtendimentoProvider");
  return context;
};
