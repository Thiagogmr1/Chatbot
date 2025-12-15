"use client";

import { Box, Button, Typography } from "@mui/material";
import type { Pergunta, Aluno } from "types/legacy";
import HistoryIcon from '@mui/icons-material/History';
import Pagination from "../components/Paginacao";
import { useState, useEffect } from "react";

interface Props {
  atendimentosFinalizados: Pergunta[];
  alunoSelecionado: Aluno | null;
  onSelectAluno: (aluno: Aluno | null) => void;
  setOpenModal: (pergunta: Pergunta) => void;
}

export default function AtendimentosFinalizados({
  atendimentosFinalizados,
  alunoSelecionado,
  onSelectAluno,
  setOpenModal,
}: Props) {

  // Agrupar por aluno
  const atendimentosPorAluno = atendimentosFinalizados.reduce((acc, ticket) => {
    if (!ticket.student) return acc;
    
    const alunoId = ticket.student.id;
    if (!acc[alunoId]) {
      acc[alunoId] = {
        aluno: ticket.student,
        tickets: [],
      };
    }
    
    acc[alunoId].tickets.push(ticket);
    return acc;
  }, {} as Record<number, { aluno: Aluno; tickets: Pergunta[] }>);

  const [page, setPage] = useState(0);
  const rowsPerPage = 4;

  const listaAlunos = Object.values(atendimentosPorAluno);

  useEffect(() => {
    setPage(0);
  }, [listaAlunos.length]);

  if (listaAlunos.length === 0) return null;

  const alunosPaginados = listaAlunos.slice(
    page * rowsPerPage,
    (page + 1) * rowsPerPage
  );

  return (
    <Box className="w-[96%] p-[1%] ml-[1.5%] mt-[10px] mb-[10px] drop-shadow-md space-y-3">
      {alunosPaginados.map(({ aluno, tickets }) => {
        const selecionado = alunoSelecionado?.id === aluno.id;
        const ultimoTicket = tickets.sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )[0];
        const totalTickets = tickets.length;

        return (
          <Box
            key={aluno.id}
            onClick={() => onSelectAluno(aluno)}
            sx={{
              cursor: "pointer",
              width: "100%",
              minHeight: "90px",
              maxWidth: "940px",
              borderRadius: "8px",
              border: "1px solid rgba(0,0,0,0.10)",
              background: "#FFF",
              boxShadow: selecionado ? "0 3px 4px 0 rgb(190, 194, 201)" : "none",
              display: "flex",
              alignItems: "center",
              padding: "16px",
              transition: "all 0.2s ease-in-out",
            }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ lineHeight: 1.4 }}>
                
                {/* Nome */}
                <strong style={{ fontSize: '1rem' }}>
                  {aluno.name}
                </strong>

                {/* RA */}
                <Box
                  component="span"
                  className="text-primary"
                  sx={{
                    mx: 0.5,
                    fontWeight: "bold",
                    fontSize: "0.85rem",
                    display: { xs: "block", sm: "block", md: "inline", lg: "inline"},
                  }}
                >
                  • RA: {aluno.ra?.[0]?.value || "N/A"}
                </Box>
                < br/>
                {/* Total de atendimentos */}
                <Box
                  component="span"
                  sx={{
                    mt: "15px",
                    fontSize: '0.85rem',
                    color: '#6b7280',
                    display: { xs: "block", sm: "block", md: "inline", lg: "inline"},
                  }}
                >
                  {totalTickets} atendimento{totalTickets !== 1 ? 's' : ''}
                </Box>

                {/* Último atendimento */}
                <Box
                  component="span"
                  sx={{
                    color: '#4B5563',
                    mx: 0.5,
                    display: { xs: "block", sm: "inline" },
                    fontSize: '0.9rem',
                  }}
                >
                  • Último: {new Date(ultimoTicket.created_at).toLocaleDateString("pt-BR")}
                </Box>
              </Typography>
            </Box>
            
            <Box flex={"0"}>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenModal(ultimoTicket);
                }}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 1,

                  minWidth: { xs: "100px", sm: "100px", md: "100px", lg: "180px" },
                  height: "auto",

                  color: "white",
                  fontWeight: 500,
                  padding: 1.2,
                  bgcolor: "#1a2852",
                  borderRadius: "8px",

                  "&:hover": {
                    bgcolor: "#141e3d",
                  },
                }}
              >
                <HistoryIcon sx={{ color: "white" }} />
                  Ver Histórico
              </Button>
            </Box>
          </Box>
        );
      })}
      <Pagination
        page={page}
        rowsPerPage={rowsPerPage}
        totalItems={listaAlunos.length}
        totalPages={Math.ceil(listaAlunos.length / rowsPerPage)}
        onPageChange={setPage}
      />
    </Box>
  );
}