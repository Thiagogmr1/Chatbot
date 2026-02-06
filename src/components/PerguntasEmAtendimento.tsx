"use client";

import {Box, Typography, TextField, Button, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { Aluno, Pergunta, Resposta } from "types/legacy";
import { useState, useEffect, useRef } from "react";
import filtrarUsuarios from "../utils/Filtros/filtroUsuarios";
import { useIsMobile } from "../hooks/useIsMobile";
import api from "../services/api";
import DetalhesAluno from "./DetalhesDoAluno";
import { registerChatHandlers } from "../features/chat/chat.handlers";
import { chatSocket } from "../features/chat/chat.socket";
import { useAtendimento } from "../contexts/AtendimentoContext";

interface Props {
  perguntas: Pergunta[];
  respostas: { [id: number]: string };
  handleChangeResposta: (id: number, value: string) => void;
  onSelectAluno: (aluno: Aluno | null) => void;
  expandedAtendimento: number | null;
  setExpandedAtendimento: (id: number | null) => void;
  setExpandedPendente: (id: number | null) => void;
  adicionarResposta: (perguntaId: number) => void;
  onFinalizarAtendimento: (pergunta: Pergunta) => void;
  confirmarEnvioResposta: (perguntaId: number) => void;
  buscaAtendimento: string;
}

export default function PerguntasEmAtendimento({
  perguntas,
  respostas,
  handleChangeResposta,
  onSelectAluno,
  expandedAtendimento,
  setExpandedAtendimento,
  setExpandedPendente,
  buscaAtendimento,
  confirmarEnvioResposta,
  onFinalizarAtendimento,
}: Props) {
  const { emAtendimento, setEmAtendimento } = useAtendimento();

  const perguntasFiltradas = emAtendimento.filter(
    (p) => 
      p.student &&
      p.status === "ONGOING" &&
      filtrarUsuarios([p.student], buscaAtendimento).length > 0
  );

  const [usuarioLogado, setUsuarioLogado] = useState<string>("");
  const messageContainersRef = useRef<Record<number, HTMLDivElement | null>>({});
  const containerRef = useRef<HTMLDivElement | null>(null);
  const accordionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const detalhesAlunoRef = useRef<Record<number, HTMLDivElement | null>>({});

  const isMobile = useIsMobile();

  /*
  // Função auxiliar para scroll
  const scrollToBottom = (ticketId: number) => {
    setTimeout(() => {
      const container = messageContainersRef.current[ticketId];
      if (container) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "smooth"
        });
      }
    }, 100);
  };
  */

  const expandedAtendimentoRef = useRef<number | null>(null);

  useEffect(() => {
    if (!expandedAtendimento) return;
  
    expandedAtendimentoRef.current = expandedAtendimento;
  
    chatSocket.join(expandedAtendimento);
    chatSocket.history(expandedAtendimento);
  
    return () => {
      // chatSocket.close(expandedAtendimento);
    };
  }, [expandedAtendimento]);  

  /*
  // Auto-scroll para novas mensagens
  useEffect(() => {
    if (expandedAtendimento) {
      scrollToBottom(expandedAtendimento);
    }
  }, [expandedAtendimento, emAtendimento]);

  useEffect(() => {
    if (!isMobile) return;
    if (!expandedAtendimento) return;
  
    const el = detalhesAlunoRef.current[expandedAtendimento];
  
    if (el) {
      setTimeout(() => {
        const y =
          el.getBoundingClientRect().top +
          window.pageYOffset - 10;
  
        window.scrollTo({
          top: y,
          behavior: "smooth",
        });
      }, 150);
    }
  }, [expandedAtendimento, isMobile]);
  */

  // Buscar info do usuário logado
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await api.get("/me");
  
        if (response.data.success && response.data.data?.userInfo) {
          setUsuarioLogado(response.data.data.userInfo.name);
        }
      } catch (err) {
        console.error("Erro ao buscar info do usuário:", err);
      }
    };
  
    fetchUserInfo();
  }, []);

  // Registrar handlers do chat
  useEffect(() => {
    const cleanup = registerChatHandlers({
      onMessage: (msg) => {
        setEmAtendimento(prev => {
          return prev.map(ticket => {
            if (ticket.id !== msg.ticket_id) return ticket; // tickets que não mudaram permanecem
        
            const novaMensagem: Resposta = {
              remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
              conteudo: msg.body,
              timestamp: msg.sent_at,
              userSender: msg.userSender,
            };
        
            const respostasExistentes = ticket.resposta || [];
            const jaExiste = respostasExistentes.some(
              m => m.timestamp === novaMensagem.timestamp && m.conteudo === novaMensagem.conteudo
            );
            if (jaExiste) return ticket; // evita duplicata

            return {
              ...ticket,
              resposta: [...respostasExistentes, novaMensagem], // cria novo array
            };
          });
        });

        /*
        // scroll se o ticket estiver aberto
        if (expandedAtendimentoRef.current === msg.ticket_id) {
          setTimeout(() => scrollToBottom(msg.ticket_id), 100);
        }
        */
      },

      onHistory: ({ ticket_id, messages }) => {
        const historico: Resposta[] = messages.map((m: any) => ({
          remetente: m.direction === "RECEIVED" ? "aluno" : "coordenador",
          conteudo: m.body,
          timestamp: m.sent_at,
          userSender: m.userSender,
        }));
  
        setEmAtendimento(prev =>
          prev.map(ticket => {
            if (ticket.id !== ticket_id) return ticket;
  
            const existentes = ticket.resposta ?? [];
  
            const todas = [...existentes, ...historico];
  
            const unicas = todas.filter(
              (msg, index, self) =>
                index === self.findIndex(m =>
                  m.timestamp === msg.timestamp &&
                  m.conteudo === msg.conteudo
                )
            );
  
            // Ordenar do mais antigo para o mais recente
            unicas.sort(
              (a, b) =>
                new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
            );
  
            return {
              ...ticket,
              resposta: unicas,
            };
          })
        );
  
        /*
        setTimeout(() => scrollToBottom(ticket_id), 150);
        */
      },
  
      onDelivered: (payload) => {
        console.log("Mensagem entregue:", payload);
      },
  
      onClosed: (payload) => {
        console.log("Chat fechado:", payload);
      },
  
      onError: (err) => {
        console.error("Erro no chat:", err);
      },
    });
  
    return cleanup;
  }, []);

  return (
    <Box className="w-full pl-5 pr-5 ml-1 mt-[10px] mb-[10px] rounded-md drop-shadow-md space-y-3">
      {perguntas.length === 0 ? (
        <Typography className="text-sm text-gray-500 ml-[49px]">
          Nenhum atendimento em andamento.
        </Typography>
      ) : perguntasFiltradas.length === 0 ? (
        <Typography className="text-sm text-gray-500 ml-[49px]">
          Nenhum aluno encontrado.
        </Typography>
      ) : (
        <div ref={containerRef} className="space-y-3 overflow-y-auto overflow-x-hidden pr-2" style={{ maxHeight: isMobile? "85vh" : "60vh" }}>
          {perguntasFiltradas.map((p) => {
            const createdAt = new Date(p.created_at);
            const data = createdAt.toLocaleDateString();
            const hora = createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            const ticketAtual = emAtendimento.find(t => t.id === p.id);
            if (!ticketAtual) return null;

            return (
              <Box key={`container-accordion-${p.id}`}>
                <Accordion
                  key={`${p.id}`}
                  ref={(el: HTMLDivElement | null) => { accordionRefs.current[p.id] = el; }}
                  expanded={expandedAtendimento === p.id}
                  onChange={(_, isExpanded) => {
                    setExpandedAtendimento(isExpanded ? p.id : null);
                    if (isExpanded) {
                      setExpandedPendente(null);
                      onSelectAluno(p.student || null);
                    } else {
                      onSelectAluno(null);
                    }
                  }}
                >
                  <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{
                        '&:focus': { outline: 'none' },
                        '&.Mui-focusVisible': { outline: 'none', boxShadow: 'none' },
                      }}>
                    <div className="flex flex-wrap justify-between w-full items-start gap-2">
                      <div className="flex flex-wrap items-center gap-1 min-w-0">
                        <span className="font-medium">{p.student?.name}</span>
                        <span className="mx-2" style={{ transform: "scale(1.5)", display: "inline-block" }}>•</span>
                        <span className="text-primary">{p.type}</span>
                      </div>
                      <div className="whitespace-nowrap text-gray-500">
                        <span>{data}</span>
                        <span className="mx-2" style={{ transform: "scale(1.5)", display: "inline-block" }}>•</span>
                        <span>{hora}</span>
                      </div>
                    </div>
                  </AccordionSummary>

                  <AccordionDetails>
                    {/* CONTAINER COM REF CONECTADA */}
                    <Box
                      ref={(el: HTMLDivElement | null) => {
                        messageContainersRef.current[p.id] = el;
                      }}
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                        mt: -1,
                        maxHeight: isMobile ? "20vh" : "50vh",
                        overflowY: "auto",
                        pr: 1,
                        scrollBehavior: "smooth",
                        "&::-webkit-scrollbar": {
                          width: "6px",
                        },
                        "&::-webkit-scrollbar-track": {
                          background: "#f1f1f1",
                          borderRadius: "3px",
                        },
                        "&::-webkit-scrollbar-thumb": {
                          background: "#888",
                          borderRadius: "3px",
                        },
                        "&::-webkit-scrollbar-thumb:hover": {
                          background: "#555",
                        },
                      }}
                    >
                      <Box sx={{ alignSelf: "flex-start", backgroundColor: "#e5e7eb", color: "#000", padding: "8px 12px", borderRadius: "12px", maxWidth: "70%", wordWrap: "break-word" }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: "bold"}}>{p.student?.name}:</Typography>
                        <Typography variant="body2">{p.description}</Typography>
                        <Typography variant="caption" display="block" align="right" sx={{ opacity: 0.7, marginTop: "2%" }}>
                          {new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Box>

                      {ticketAtual?.resposta?.map((m: Resposta) => (
                        <Box
                          key={`msg-${p.id}-${m.timestamp}`}
                          sx={{
                            alignSelf: m.remetente === "coordenador" ? "flex-end" : "flex-start",
                            backgroundColor: m.remetente === "coordenador" ? "#3b82f6" : "#e5e7eb",
                            color: m.remetente === "coordenador" ? "#fff" : "#000",
                            padding: "12px 16px",
                            borderRadius: "12px",
                            maxWidth: "70%",
                            wordWrap: "break-word",
                            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                          }}
                        >
                          <Typography variant="body2">
                            <strong>{m.userSender?.name || (m.remetente === "coordenador" ? usuarioLogado : p.student?.name)}:</strong>
                            <br />
                            {m.conteudo}
                            {m.timestamp && (
                              <Typography variant="caption" display="block" align="right" sx={{ opacity: 0.7, marginTop: "2%" }}>
                                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </Typography>
                            )}
                          </Typography>
                        </Box>
                      ))}
                      
                      {/* ELEMENTO VAZIO PARA SCROLL */}
                      <div style={{ height: "1px", visibility: "hidden" }} />
                    </Box>

                    <TextField
                      fullWidth
                      variant="outlined"
                      value={respostas[p.id] || ""}
                      onChange={(e) => handleChangeResposta(p.id, e.target.value)}
                      placeholder="Digite sua resposta..."
                      multiline
                      rows={3}
                      sx={{ mt: 1, mb: 1 }}
                    />

                    <Box sx={{ display: "flex", justifyContent: "center", gap: 6, mt: 2 }}>
                      {/* Botão Enviar resposta */}
                      <Button
                          disabled={!respostas[p.id]?.trim()}
                          onClick={() => confirmarEnvioResposta(p.id)}
                          style={{
                            color: 'white',
                            fontWeight: '500',
                          }}
                          sx={{
                            width: { xs: "95%", sm: "220px" },
                            height: "48px",
                            bgcolor: "#1a2852",
                            borderRadius: "8px",
                            opacity: !respostas[p.id]?.trim() ? 0.5 : 1,
                            cursor: !respostas[p.id]?.trim() ? "not-allowed" : "pointer",
                            "&:hover": {
                              bgcolor: "#141e3d",
                            },
                          }}
                        >
                          Enviar Resposta
                        </Button>

                        {/* Botão Finalizar */}
                        <Button
                          onClick={() => onFinalizarAtendimento(p)}
                          sx={{
                            width: { xs: "95%", sm: "220px" },
                            height: "48px",
                            bgcolor: "#1a2852",
                            color: "white",
                            fontWeight: 500,
                            borderRadius: "8px",
                            "&:hover": {
                              bgcolor: "#141e3d",
                            },
                          }}
                        >
                          Finalizar
                        </Button>
                    </Box>
                  </AccordionDetails>
                </Accordion>

                {/* Detalhes do Aluno abaixo do accordion para mobile */}
                {isMobile && expandedAtendimento === p.id && (
                  <Box 
                    className="mt-2 mb-4" 
                    sx={{ display: 'block', background: '#ffffff', padding: '20px', borderRadius: '8px' }} 
                    ref={(el: HTMLDivElement | null) => {
                      detalhesAlunoRef.current[p.id] = el;
                    }}
                  >
                    <DetalhesAluno aluno={p.student || null} />
                  </Box>
                )}
              </Box>
            );
          })}
        </div>
      )}
    </Box>
  );
}