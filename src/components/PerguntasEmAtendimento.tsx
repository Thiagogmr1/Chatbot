"use client";

import {Box, Typography, TextField, Button, Accordion, AccordionSummary, AccordionDetails, } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { Aluno, Pergunta, Resposta } from "types/legacy";
import { useState, useEffect } from "react";
import React from "react";
import axios from "axios";
import filtrarUsuarios from "../utils/Filtros/filtroUsuarios";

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

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const userString = localStorage.getItem("user");
        const user = userString ? JSON.parse(userString) : null;
        const token = user?.token || "";
        if (!token) return;

        const response = await axios.get("http://localhost:3001/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.data.success && response.data.data?.userInfo) {
          setUsuarioLogado(response.data.data.userInfo.name);
        }
      } catch (err) {
        console.error("Erro ao buscar info do usuário:", err);
      }
    };

    fetchUserInfo();
  }, []);

  useEffect(() => {
  if (!expandedAtendimento) return; // Se não há ticket expandido
  
    const fetchMessageHistory = async () => {
      try {
        const userString = localStorage.getItem("user");
        const user = userString ? JSON.parse(userString) : null;
        const token = user?.token || "";
        
        const response = await axios.get(
          `http://localhost:3001/tickets/${expandedAtendimento}/messages`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        
        // Converter DTOs para o formato Resposta
        const historicoMensagens: Resposta[] = response.data.map((msg: any) => ({
          remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
          conteudo: msg.body,
          timestamp: msg.sent_at,
          // Adicionar outras propriedades se necessário
        }));
        
        // Atualizar o ticket com o histórico
        setEmAtendimento(prev => prev.map(ticket => {
          if (ticket.id === expandedAtendimento) {
            return {
              ...ticket,
              resposta: historicoMensagens
            };
          }
          return ticket;
        }));
        
      } catch (err) {
        console.error("Erro ao carregar histórico:", err);
      }
    };
    
    fetchMessageHistory();
  }, [expandedAtendimento]); // Executar quando o ticket expandido mudar

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const accordionRefs = React.useRef<Record<number, HTMLDivElement | null>>({});

  return (
    <Box className="w-full pl-5 pr-5 ml-1 mt-[10px] mb-[10px] rounded-md drop-shadow-md space-y-3">
      {perguntas.length === 0 ? (
        
        <Typography className="text-sm text-gray-500 ml-[49px]">
          Nenhum atendimento em andamento no momento.
        </Typography>

      ) : perguntasFiltradas.length === 0 ? (

        <Typography className="text-sm text-gray-500 ml-[49px]">
          Nenhum aluno encontrado.
        </Typography>
      ) : (

        <div
        ref={containerRef}
        className="
          space-y-3
          overflow-y-auto
          overflow-x-hidden
          max-h-[450px]  /* Ajuste esse valor se quiser mais ou menos cards visíveis */
          pr-2
        "
      >

        {perguntasFiltradas.map((p) => {
          const createdAt = new Date(p.created_at);
          const data = createdAt.toLocaleDateString();
          const hora = createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

          // Verificação simples para mensagens grandes ou muitas
          const mensagensGrandesOuMuitas =
            (p.resposta?.length ?? 0) > 3 ||
            p.resposta?.some((m) => m.conteudo.length > 300);

          return (
            <Accordion
              key={p.id}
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
              TransitionProps={{
                onEntered: () => {
                  const container = containerRef.current;
                  const accordionEl = accordionRefs.current[p.id];
                  if (container && accordionEl) {
                    container.scrollTo({
                      top: accordionEl.offsetTop - container.offsetTop - 10,
                      behavior: "smooth",
                    });
                  }
                },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                  "&:focus": { outline: "none" },
                  "&.Mui-focusVisible": { outline: "none", boxShadow: "none" },
                }}
              >
                <div className="flex flex-wrap justify-between w-full items-start gap-2">
                  <div className="truncate">
                    <span className="font-medium">{p.student?.name}</span>
                    <span className="mx-2" 
                        style={{ transform: "scale(1.5)", display: "inline-block", }}
                    > •
                    </span>
                    <span className="text-primary">{p.type}</span>

                  </div>

                  <div className="whitespace-nowrap text-gray-500">
                    <span>{data}</span>
                    <span className="mx-2"
                      style={{ transform: "scale(1.5)", display: "inline-block", }}
                    > •
                    </span>
                    <span>{hora}</span>
                  </div>
                </div>

              </AccordionSummary>

              <AccordionDetails>
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1,
                    mt: -1,
                    maxHeight: mensagensGrandesOuMuitas ? "300px" : "none",
                    overflowY: mensagensGrandesOuMuitas ? "auto" : "visible",
                    pr: mensagensGrandesOuMuitas ? -2 : 0,
                  }}
                >

                  {/* Mensagem inicial */}
                  <Box
                    sx={{
                      alignSelf: "flex-start",
                      backgroundColor: "#e5e7eb",
                      color: "#000",
                      padding: "8px 12px",
                      borderRadius: "12px",
                      maxWidth: "70%",
                      wordWrap: "break-word",
                    }}
                  >
                    <Typography variant="body2">{p.description}</Typography>
                  </Box>

                  {/* Mensagens subsequentes */}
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
                        {/* Mostrar nome do remetente se disponível */}
                        <strong>
                          {m.userSender?.name || (m.remetente === "coordenador" ? usuarioLogado : "Aluno")}:
                        </strong>
                        <br />
                        {m.conteudo}
                        {/* Mostrar timestamp se disponível */}
                        {m.timestamp && (
                          <Typography variant="caption" display="block" sx={{ mt: 0.5, opacity: 0.7 }}>
                            {new Date(m.timestamp).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </Typography>
                        )}
                      </Typography>
                    </Box>
                  ))}
                </Box>

                {/* Caixa de resposta */}
                <TextField
                  fullWidth
                  variant="outlined"
                  value={respostas[p.id] || ""}
                  onChange={(e) => handleChangeResposta(p.id, e.target.value)}
                  placeholder="Digite sua nova resposta..."
                  multiline
                  rows={3}
                  sx={{ mt: 1, mb: 1 }}
                />

                {/* Botões */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 6,
                    mt: 2,
                  }}
                >
                  <Button
                    disabled={!respostas[p.id] || respostas[p.id].trim() === ""}
                      onClick={() => confirmarEnvioResposta(p.id)}
                        sx={{
                          backgroundColor: "#3b82f6",
                          color: "#fff",
                          borderRadius: "12px",
                          padding: "8px 16px",
                          textTransform: "none",
                          "&:hover": { backgroundColor: "#2563eb" },
                          "&.Mui-disabled": { backgroundColor: "rgba(59,130,246,0.5)",
                          color: "rgba(255,255,255,0.9)",
                          },
                    }}
                  >
                    Enviar outra Resposta
                  </Button>

                  <Button
                    variant="contained"
                      onClick={() => onFinalizarAtendimento(p)}
                        sx={{
                          backgroundColor: "#1e3a8a",
                          color: "#fff",
                          borderRadius: "12px",
                          padding: "8px 16px",
                          textTransform: "none", "&:hover": { backgroundColor: "#1e40af" },
                       }}
                      >

                    Finalizar Atendimento
                  </Button>
                </Box>
              </AccordionDetails>
            </Accordion>
          );
        })}
      </div>
      )}
    </Box>
  );
}