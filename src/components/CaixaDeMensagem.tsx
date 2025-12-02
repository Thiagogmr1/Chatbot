"use client";

import Typography from "@mui/material/Typography";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { AccordionActions, Button, TextField, Box } from "@mui/material";
import { ExpandMoreOutlined } from "@mui/icons-material";
import type { Aluno, Pergunta } from "../types/legacy";
import { useRef, useEffect } from "react"; // Adicione useEffect aqui

interface MessageProps {
  pendentes: Pergunta[];
  totalPendentes: number;
  perguntas: Pergunta[];
  totalEmAtendimento: number;
  respostas: { [id: number]: string };
  onChangeResposta: (id: number, value: string) => void;
  onRequestMovePergunta: (id: number) => void;
  expandedPendente: number | null;
  setExpandedPendente: (id: number | null) => void;
  setExpandedAtendimento: (id: number | null) => void;
  onSelectAluno: (aluno: Aluno | null) => void;
  onFinalizarAtendimento?: (pergunta: Pergunta) => void;
}

export default function Message({
  pendentes,
  totalPendentes,
  respostas,
  onChangeResposta,
  onRequestMovePergunta,
  expandedPendente,
  setExpandedPendente,
  setExpandedAtendimento,
  onSelectAluno,
}: MessageProps) {

  // ===== ADICIONE ESTES USEFFECTS PARA DEBUG/RENDER =====
  
  // 1. Monitorar quando pendentes mudam (para novos tickets)
  useEffect(() => {
    console.log("📨 [Message] Pendentes atualizados:", {
      quantidade: pendentes.length,
      ids: pendentes.map(p => p.id),
      temRespostas: pendentes.map(p => ({
        id: p.id,
        respostas: p.resposta?.length || 0
      }))
    });
  }, [pendentes]);

  // 2. Monitorar quando uma pergunta específica tem suas respostas atualizadas
  useEffect(() => {
    if (expandedPendente) {
      const perguntaAtual = pendentes.find(p => p.id === expandedPendente);
      if (perguntaAtual) {
        console.log("📨 [Message] Pergunta expandida atualizada:", {
          id: perguntaAtual.id,
          aluno: perguntaAtual.student?.name,
          respostas: perguntaAtual.resposta?.length || 0,
          conteudoRespostas: perguntaAtual.resposta?.map(r => 
            `${r.remetente}: ${r.conteudo.substring(0, 50)}...`
          )
        });
      }
    }
  }, [pendentes, expandedPendente]);

  // 3. Forçar rerender quando respostas de tickets mudam
  useEffect(() => {
    console.log("📨 [Message] Respostas state atualizado:", {
      idsComResposta: Object.keys(respostas).length,
      ids: Object.keys(respostas)
    });
  }, [respostas]);

  // Refs para os accordions
  const containerRef = useRef<HTMLDivElement | null>(null);
  const accordionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  
  // ===== FUNÇÃO PARA RENDERIZAR RESPOSTAS EXISTENTES =====
  // Adicione esta função para mostrar as respostas já existentes
  const renderRespostasExistentes = (pergunta: Pergunta) => {
    if (!pergunta.resposta || pergunta.resposta.length === 0) {
      return null;
    }

    return (
      <Box className="mt-3 mb-2 p-3 bg-gray-50 rounded-lg">
        <Typography variant="subtitle2" className="font-semibold mb-2 text-gray-700">
          Histórico de mensagens:
        </Typography>
        {pergunta.resposta.map((resposta, index) => (
          <Box 
            key={index} 
            className={`mb-2 p-2 rounded ${
              resposta.remetente === 'coordenador' 
                ? 'bg-blue-50 ml-4 border-l-4 border-blue-500' 
                : 'bg-green-50 mr-4 border-l-4 border-green-500'
            }`}
          >
            <Typography variant="caption" className="font-medium text-gray-600">
              {resposta.remetente === 'coordenador' ? 'Você' : pergunta.student?.name || 'Aluno'}:
            </Typography>
            <Typography variant="body2" className="text-gray-800 mt-1">
              {resposta.conteudo}
            </Typography>
          </Box>
        ))}
      </Box>
    );
  };

  return (
    <div className=" w-full pl-5 pr-5 ml-1 mt-3 mb-3 rounded-md drop-shadow-md space-y-3 overflow-hidden">
      {totalPendentes === 0 ? (
        <Typography className="text-sm text-gray-500 py-2">
          Tudo em dia! Nenhuma pergunta pendente no momento.
        </Typography>
      ) : pendentes.length === 0 ? (
        <Typography className="text-sm text-gray-500 py-2">
          Nenhum aluno encontrado.
        </Typography>
      ) : (
        <div
          ref={containerRef}
          className="
            space-y-3
            min-h-[20vh]
            max-h-[60vh] sm:max-h-[50vh] md:max-h-[60vh]
            overflow-y-auto
            overflow-x-hidden
            pr-2
            min-w-0
          "
        >
          {pendentes.map((p) => {
            const createdAt = new Date(p.created_at);
            const data = createdAt.toLocaleDateString();
            const hora = createdAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            return (
              <Accordion
                TransitionProps={{
                  onEntered: () => {
                    const container = containerRef.current;
                    const accordionEl = accordionRefs.current[p.id];
                    if (container && accordionEl) {
                      container.scrollTo({
                        top: accordionEl.offsetTop - container.offsetTop - 10,
                        behavior: 'smooth',
                      });
                    }
                  },
                }}
                key={p.id}
                ref={(el: HTMLDivElement | null) => { accordionRefs.current[p.id] = el; }}
                expanded={expandedPendente === p.id}
                onChange={(_, isExpanded) => {
                  setExpandedPendente(isExpanded ? p.id : null);
                  if (isExpanded) {
                    setExpandedAtendimento(null);
                    onSelectAluno(p.student || null);
                    
                    // Log quando expandir para verificar dados
                    console.log("🔍 [Message] Expandindo pergunta:", {
                      id: p.id,
                      temRespostas: p.resposta?.length || 0,
                      respostas: p.resposta
                    });
                  } else {
                    onSelectAluno(null);
                  }
                }}
                className="w-full"
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreOutlined />}
                  sx={{
                    '&:focus': { outline: 'none' },
                    '&.Mui-focusVisible': { outline: 'none', boxShadow: 'none' },
                  }}
                >
                  <div className="flex flex-wrap justify-between w-full items-start gap-2">
                    {/* Nome e tipo */}
                    <div className="flex flex-wrap items-center gap-1 min-w-0">
                      <span className="font-medium">{p.student?.name}</span>
                      <span
                        className="mx-1"
                        style={{ transform: "scale(1.5)", display: "inline-block" }}
                      >
                        •
                      </span>
                      <span className="text-primary">{p.type}</span>
                      
                      {/* Badge para mostrar número de respostas */}
                      {p.resposta && p.resposta.length > 0 && (
                        <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {p.resposta.length} mensagem{p.resposta.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>

                    {/* Data e hora */}
                    <div className="flex flex-wrap items-center gap-1 text-gray-500 min-w-0">
                      <span>{data}</span>
                      <span
                        className="mx-1"
                        style={{ transform: "scale(1.5)", display: "inline-block" }}
                      >
                        •
                      </span>
                      <span>{hora}</span>
                    </div>
                  </div>
                </AccordionSummary>

                <AccordionDetails className="flex flex-col gap-2" sx={{ pt: 0, pb: 0, mt: -1 }}>
                  {/* Descrição da pergunta */}
                  <Typography className="text-sm text-gray-500 text-justify">
                    {p.description}
                  </Typography>

                  {/* ===== HISTÓRICO DE MENSAGENS ===== */}
                  {renderRespostasExistentes(p)}

                  {/* Campo para nova resposta */}
                  <TextField
                    fullWidth
                    variant="outlined"
                    value={respostas[p.id] || ""}
                    onChange={(e) => onChangeResposta(p.id, e.target.value)}
                    placeholder="Digite sua resposta aqui..."
                    multiline
                    rows={3}
                    className="mt-1"
                  />
                </AccordionDetails>

                <AccordionActions>
                  <Box sx={{ display: "flex", mt: 1, mb: 1, justifyContent: "center", width: "100%" }}>
                    <Button
                      onClick={() => onRequestMovePergunta(p.id)}
                      disabled={!respostas[p.id] || respostas[p.id].trim() === ""}
                      className="bg-primary w-full h-12"
                      style={{
                        color: 'white',
                        fontWeight: '500',
                      }}
                      sx={{
                        width: { xs: "95%", sm: "220px" },
                        opacity: !respostas[p.id] || respostas[p.id].trim() === "" ? 0.5 : 1,
                        cursor: !respostas[p.id] || respostas[p.id].trim() === "" ? 'not-allowed' : 'pointer',
                        bgcolor: '#1a2852',
                        '&:hover': {
                          bgcolor: '#141e3d',
                        },
                      }}
                    >
                      Enviar Resposta
                    </Button>
                  </Box>
                </AccordionActions>
              </Accordion>
            );
          })}
        </div>
      )}
    </div>
  );
}