"use client";

import Typography from "@mui/material/Typography";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { AccordionActions, Button, TextField, Box } from "@mui/material";
import { ExpandMoreOutlined } from "@mui/icons-material";
import type { Aluno, Pergunta } from "../types/legacy";
import { useRef } from "react";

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

  // Refs para os accordions
  const containerRef = useRef<HTMLDivElement | null>(null);
  const accordionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  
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
                  <Typography className="text-sm text-gray-500 text-justify">
                    {p.description}
                  </Typography>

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