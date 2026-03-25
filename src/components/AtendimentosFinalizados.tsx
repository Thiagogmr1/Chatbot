"use client";

import { Box, Button, Typography, Stack } from "@mui/material";
import type { Ticket, Aluno } from "types/legacy";
import HistoryIcon from '@mui/icons-material/History';
import Pagination from "../components/Paginacao";
import { useState, useEffect } from "react";
import { useIsMobile } from "../hooks/useIsMobile";

interface Props {
  atendimentosFinalizados: Ticket[];
  alunoSelecionado: Aluno | null;
  onSelectAluno: (aluno: Aluno | null) => void;
  setOpenModal: (pergunta: Ticket) => void;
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
  }, {} as Record<number, { aluno: Aluno; tickets: Ticket[] }>);

  const isMobile = useIsMobile();

  const [page, setPage] = useState(0);
  const rowsPerPage = isMobile ? 3 : 4;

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
        
        // Criar uma cópia do array antes de ordenar para evitar mutação in place
        const ultimoTicket = [...tickets].sort(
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
                      {/* INFORMAÇÕES DO ALUNO */}
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Stack spacing={0.5}>
              <Stack
                direction="row"
                alignItems="center"
                spacing={0.5}
                flexWrap="wrap"
              >
                <Typography fontWeight={600} fontSize="1rem">
                  {aluno.name}
                </Typography>

                <Typography
                  fontSize="0.85rem"
                  fontWeight={600}
                  color="#102753"
                >
                  • RA: {aluno.ra?.[0]?.value || "N/A"}
                </Typography>
              </Stack>

              <Typography
                fontSize="0.85rem"
                color="text.secondary"
              >
                {totalTickets} atendimento
                {totalTickets !== 1 ? "s" : ""} • Último:{" "}
                {new Date(
                  ultimoTicket.created_at
                ).toLocaleDateString("pt-BR")}
              </Typography>
            </Stack>
          </Box>
            
          {/* BOTÃO VER HISTÓRICO */}
            <Box sx={{ ml: { xs: 2, md: 3 } }}>
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenModal(ultimoTicket);
                }}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1,

                  minWidth: { xs: "100%", sm: "100px", md: "180px" },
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
                <HistoryIcon />
                <Typography
                  component="span"
                  sx={{ display: { xs: "none", sm: "none", md: "inline" } }}
                >
                  Ver histórico
                </Typography>
                <Typography
                  component="span"
                  sx={{ display: { sm: "inline", md: "none" } }}
                >
                  Histórico
                </Typography>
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