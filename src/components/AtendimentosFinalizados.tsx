"use client";

import { Box, Typography } from "@mui/material";
import type { Pergunta, Aluno } from "types/legacy";

interface Props {
  atendimentosFinalizados: Pergunta[];
  alunoSelecionado: Aluno | null;
  onSelectAluno: (aluno: Aluno | null) => void;
  setOpenModal: (pergunta: Pergunta) => void; // Para abrir modal de histórico completo
}

export default function AtendimentosFinalizados({
  atendimentosFinalizados,
  alunoSelecionado,
  onSelectAluno,
  setOpenModal,
}: Props) {
  if (!atendimentosFinalizados || atendimentosFinalizados.length === 0) {
    return null;
  }

  return (
    <Box className="w-full p-[1%] ml-[29px] mt-[10px] mb-[10px] drop-shadow-md space-y-3">
      {atendimentosFinalizados.map((p) => {
        const aluno = p.student; // seu legacy usa "student"
        if (!aluno) return null; // previne erros se student for undefined
        
        const selecionado = alunoSelecionado?.id === aluno.id;

        return (
          <Box
            key={p.id}
            onClick={() => onSelectAluno(aluno)}
            onDoubleClick={() => setOpenModal(p)}
            sx={{
              cursor: "pointer",
              width: "100%",
              maxWidth: "940px",
              height: "86px",
              borderRadius: "8px",
              border: "1px solid rgba(0,0,0,0.10)",
              background: "#FFF",
              boxShadow: selecionado ? "0 3px 4px 0 #3447F0" : "none",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              transition: "box-shadow 0.2s ease-in-out",
              
            }}
          >
            <Typography>
              <strong>{aluno.name}</strong>
              <span style={{ color: '#385187', margin: '0 6px' }}>•</span>
              <span style={{ fontSize: '0.90rem', color: '#385187' }}>(RA: {aluno.ra[0]?.value})</span>
              <br />
              <span style={{ fontSize: '0.9rem', color: '#4B5563' }}>
                Clique para ver mais detalhes sobre os atendimentos.
              </span>
            </Typography>

          </Box>
        );
      })}
    </Box>
  );
}
