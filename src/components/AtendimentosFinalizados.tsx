"use client";

import { Box, Typography } from "@mui/material";
import type { Pergunta, Aluno } from "types/legacy";
import { useState } from "react";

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
  const [alunoExpandido, setAlunoExpandido] = useState<number | null>(null);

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
    
    // Ordenar do mais recente para o mais antigo
    acc[alunoId].tickets.push(ticket);
    acc[alunoId].tickets.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    
    return acc;
  }, {} as Record<number, { aluno: Aluno; tickets: Pergunta[] }>);

  const listaAlunos = Object.values(atendimentosPorAluno);

  if (listaAlunos.length === 0) {
    return null;
  }

  return (
    <Box className="w-[96%] p-[1%] ml-[1.5%] mt-[10px] mb-[10px] drop-shadow-md space-y-3">
      {listaAlunos.map(({ aluno, tickets }) => {
        const selecionado = alunoSelecionado?.id === aluno.id;
        const expandido = alunoExpandido === aluno.id;
        const ultimoTicket = tickets[0]; // Mais recente
        const totalTickets = tickets.length;

        return (
          <Box key={aluno.id}>
            {/* Card principal do aluno */}
            <Box
              onClick={() => {
                setAlunoExpandido(expandido ? null : aluno.id);
                onSelectAluno(expandido ? null : aluno);
              }}
              sx={{
                cursor: "pointer",
                width: "100%",
                maxWidth: "940px",
                height: "auto",
                borderRadius: "8px",
                border: "1px solid rgba(0,0,0,0.10)",
                background: "#FFF",
                boxShadow: selecionado ? "0 3px 4px 0 #3447F0" : "none",
                display: "flex",
                alignItems: "center",
                padding: "0 16px",
                transition: "all 0.2s ease-in-out",
              }}
            >
              <Box sx={{
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexWrap: "wrap",
                gap: 0.5,

              }}>
                <Typography>
                  <strong style={{ fontSize: '1rem' }}>{aluno.name}</strong>
                  <span style={{ color: '#385187', margin: '0 6px' }}>•</span>
                  <span style={{ fontSize: '0.85rem', color: '#385187' }}>
                    RA: {aluno.ra?.[0]?.value || "N/A"}
                  </span>
                  <span style={{ color: '#385187', margin: '0 6px' }}>•</span>
                  <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    {totalTickets} atendimento{totalTickets !== 1 ? 's' : ''}
                  </span>
                  
                  <br />
                  
                  <span style={{ fontSize: '0.9rem', color: '#4B5563' }}>
                    Clique para ver {totalTickets} atendimento{totalTickets !== 1 ? 's' : ''} realizados.
                    Último: {new Date(ultimoTicket.created_at).toLocaleDateString("pt-BR")}
                  </span>
                </Typography>
              </Box>
              
              {/* Indicador de expandido */}
              <Typography sx={{ color: '#3b82f6', fontSize: '0.9rem', fontWeight: 500 }}>
                {expandido ? "▲" : "▼"}
              </Typography>
            </Box>

            {/* Lista de tickets (aparece quando expandido) */}
            {expandido && (
              <Box sx={{ ml: 2, mr: 2, mt: 1, borderLeft: "2px solid #e5e7eb", pl: 2 }}>
                {tickets.map((ticket) => {
                  const dataFormatada = new Date(ticket.created_at).toLocaleDateString("pt-BR");
                  const horaFormatada = new Date(ticket.created_at).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  return (
                    <Box
                      key={ticket.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenModal(ticket);
                      }}
                      sx={{
                        cursor: "pointer",
                        padding: "10px",
                        marginBottom: "8px",
                        backgroundColor: "#f8fafc",
                        borderRadius: "6px",
                        border: "1px solid #e2e8f0",
                        transition: "all 0.2s",
                        "&:hover": {
                          backgroundColor: "#f1f5f9",
                          borderColor: "#cbd5e1",
                        },
                      }}
                    >
                      <Typography sx={{ fontSize: '0.9rem', fontWeight: 500 }}>
                        {ticket.type}
                      </Typography>
                      <Typography sx={{ fontSize: '0.8rem', color: '#64748b' }}>
                        {dataFormatada} às {horaFormatada}
                        {ticket.resposta && (
                          <span style={{ marginLeft: "8px" }}>
                            • {ticket.resposta.length} mensagens
                          </span>
                        )}
                      </Typography>
                      <Typography 
                        sx={{ 
                          fontSize: '0.8rem', 
                          color: '#3b82f6',
                          fontWeight: 500,
                          mt: 0.5 
                        }}
                      >
                        Clique para ver conversa completa
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}