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
        const selecionado = alunoSelecionado?.nome === p.aluno.nome;

        return (
          <Box
            key={p.id}
            onClick={() => onSelectAluno(p.aluno)}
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
              <strong>{p.aluno.nome}</strong> • {p.topico} • {p.data} {p.hora}
            </Typography>
          </Box>
        );
      })}
    </Box>
  );
}
