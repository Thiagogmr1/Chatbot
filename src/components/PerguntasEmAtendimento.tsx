"use client";

import {Box, Typography, TextField, Button, Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { Aluno, Pergunta, Resposta } from "types/legacy";
import { useState, useEffect, useRef } from "react";
import React from "react";
import filtrarUsuarios from "../utils/Filtros/filtroUsuarios";
import { getSocket } from "../services/socket";
import { useIsMobile } from "../hooks/useIsMobile";
import api from "../services/api";
import DetalhesAluno from "./DetalhesDoAluno";

interface Props {
  perguntas: Pergunta[];
  respostas: { [id: number]: string };
  handleChangeResposta: (id: number, value: string) => void;
  setEmAtendimento: React.Dispatch<React.SetStateAction<Pergunta[]>>;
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
  setEmAtendimento,
  onSelectAluno,
  expandedAtendimento,
  setExpandedAtendimento,
  setExpandedPendente,
  buscaAtendimento,
  confirmarEnvioResposta,
  onFinalizarAtendimento,
}: Props) {
  const perguntasFiltradas = perguntas.filter(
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

  // ⭐ Função auxiliar para scroll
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

  // ⭐ Auto-scroll para novas mensagens
  useEffect(() => {
    if (expandedAtendimento) {
      scrollToBottom(expandedAtendimento);
    }
  }, [expandedAtendimento, perguntas]);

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

  useEffect(() => {
    console.log("📨 [PerguntasEmAtendimento] Perguntas atualizadas:", {
      quantidade: perguntas.length,
      ids: perguntas.map(p => p.id),
      temRespostas: perguntas.map(p => ({
        id: p.id,
        respostas: p.resposta?.length || 0
      }))
    });
  }, [perguntas]);
  
  useEffect(() => {
    if (expandedAtendimento) {
      const perguntaAtual = perguntas.find(p => p.id === expandedAtendimento);
      if (perguntaAtual) {
        console.log("📨 [PerguntasEmAtendimento] Pergunta em atendimento expandida:", {
          id: perguntaAtual.id,
          aluno: perguntaAtual.student?.name,
          respostas: perguntaAtual.resposta?.length || 0,
        });
      }
    }
  }, [perguntas, expandedAtendimento]);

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

  // Carregar histórico quando expandir
  useEffect(() => {
    if (!expandedAtendimento) return;
  
    const fetchMessageHistory = async () => {
      try {        
        const response = await api.get(`/tickets/${expandedAtendimento}/messages`);
        
        const historicoMensagens: Resposta[] = response.data.map((msg: any) => ({
          remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
          conteudo: msg.body,
          timestamp: msg.sent_at,
        }));
        
        setEmAtendimento(prev => prev.map(ticket => {
          if (ticket.id === expandedAtendimento) {
            const mensagensExistentes = ticket.resposta || [];
            
            const todasMensagens = [...mensagensExistentes, ...historicoMensagens];
            const mensagensUnicas = todasMensagens.filter((msg, index, self) =>
              index === self.findIndex(m => 
                m.timestamp === msg.timestamp && 
                m.conteudo === msg.conteudo
              )
            );
            
            mensagensUnicas.sort((a, b) => 
              new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
            );
            
            return {
              ...ticket,
              resposta: mensagensUnicas,
              _refresh: Date.now(), // Força rerender
            };
          }
          return ticket;
        }));

        // ⭐ Scroll após carregar histórico
        setTimeout(() => scrollToBottom(expandedAtendimento), 200);
        
      } catch (err) {
        console.error("Erro ao carregar histórico:", err);
      }
    };
    
    fetchMessageHistory();
  }, [expandedAtendimento, setEmAtendimento]);

  // LISTENER DE SOCKET
  useEffect(() => {
    if (!expandedAtendimento) return;
    
    const socket = getSocket();
    
    const handleChatNew = (message: any) => {
      console.log("📨 Nova mensagem recebida:", message);
      
      const ticketId = message.ticket_id || message.ticketId;
      
      if (!ticketId) {
        console.warn("⚠️ Mensagem sem ticket_id, não posso processar:", message);
        return;
      }
      
      if (ticketId !== expandedAtendimento) return;
      
      const novaResposta: Resposta = {
        remetente: message.direction === "RECEIVED" ? "aluno" : "coordenador",
        conteudo: message.body,
        timestamp: message.sent_at,
      };
      
      console.log(`✅ Atualizando ticket ${ticketId}`);
      
      setEmAtendimento(prev => prev.map(ticket => {
        if (ticket.id === expandedAtendimento) {
          const mensagensExistentes = ticket.resposta || [];
          
          const mensagemJaExiste = mensagensExistentes.some(
            m => m.timestamp === novaResposta.timestamp && 
                 m.conteudo === novaResposta.conteudo
          );
          
          if (mensagemJaExiste) return ticket;
          
          // ⭐ Scroll após adicionar nova mensagem
          setTimeout(() => scrollToBottom(expandedAtendimento), 50);
          
          return {
            ...ticket,
            resposta: [...mensagensExistentes, novaResposta],
            _refresh: Date.now(), // Força rerender
          };
        }
        return ticket;
      }));
    };
    
    socket.emit("chat:join", { ticket_id: expandedAtendimento });

    socket.on("chat:receive", handleChatNew);
    socket.on("chat:queued", handleChatNew);
    socket.on("chat:delivered", handleChatNew);
  
    return () => {
      socket.emit("chat:leave", { ticket_id: expandedAtendimento });
  
      socket.off("chat:receive", handleChatNew);
      socket.off("chat:queued", handleChatNew);
      socket.off("chat:delivered", handleChatNew);
    };
  }, [expandedAtendimento, setEmAtendimento]);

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

                      {p.resposta?.map((m: Resposta, idx) => (
                        <Box
                          key={idx}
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