"use client";

import Typography from "@mui/material/Typography";
import Accordion from "@mui/material/Accordion";
import AccordionDetails from "@mui/material/AccordionDetails";
import AccordionSummary from "@mui/material/AccordionSummary";
import { AccordionActions, Button, TextField, Box } from "@mui/material";
import { ExpandMoreOutlined } from "@mui/icons-material";
import type { Aluno, Pergunta } from "../types/legacy";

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

  return (
    <div className="w-full p-[1%] ml-[29px] mt-[10px] mb-[10px] rounded-md drop-shadow-md space-y-3">
      {totalPendentes === 0 ? (
        <Typography className="text-sm text-gray-500 ml-[49px]">
          Tudo em dia! Nenhuma pergunta pendente no momento.
        </Typography>
      ) : pendentes.length === 0 ? (
        <Typography className="text-sm text-gray-500 ml-[49px]">
          Nenhum aluno encontrado.
        </Typography>
      ) : (
        <div
        className="
          space-y-3
          overflow-y-auto
          overflow-x-hidden
          max-h-[295px]  /* Altura para caber 3 cards (ajustar se precisar) */
          pr-2
        "
      >
         {pendentes.map((p) => (
        <Accordion
          key={p.id}
          expanded={expandedPendente === p.id}
          onChange={(_, isExpanded) => {
            setExpandedPendente(isExpanded ? p.id : null);
            if (isExpanded) {
              setExpandedAtendimento(null);
              onSelectAluno(p.aluno);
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
              <div className="flex justify-between w-full items-center">
                <div className="truncate">
                  <span className="font-medium">{p.aluno.nome}</span>
                  <span
                    className="mx-2"
                    style={{ transform: "scale(1.5)", display: "inline-block" }}
                  >
                    •
                  </span>
                  <span className="text-primary">{p.topico}</span>
                </div>

                <div className="whitespace-nowrap text-gray-500">
                  <span>{p.data}</span>
                  <span
                    className="mx-2"
                    style={{ transform: "scale(1.5)", display: "inline-block" }}
                  >
                    •
                  </span>
                  <span>{p.hora}</span>
                </div>
              </div>
            </AccordionSummary>

            <AccordionDetails className="flex flex-col gap-6">
              <Typography className="text-sm text-gray-500">
                {p.conteudo}
              </Typography>

              <TextField
                fullWidth
                variant="outlined"
                value={respostas[p.id] || ""}
                onChange={(e) => onChangeResposta(p.id, e.target.value)}
                placeholder="Digite sua resposta aqui..."
                multiline
                rows={3}
                className="mt-2"
              />
            </AccordionDetails>

            <AccordionActions>
              <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                <Button
                  disabled={!respostas[p.id] || respostas[p.id].trim() === ""}
                  onClick={() => onRequestMovePergunta(p.id)}
                  sx={{
                    width: "180px", // largura fixa igual ao outro botão
                    backgroundColor: "#3b82f6",
                    color: "#fff",
                    borderRadius: "12px",
                    padding: "8px 16px",
                    textTransform: "none",
                    "&:hover": {
                      backgroundColor: "#2563eb",
                    },
                    "&.Mui-disabled": {
                      backgroundColor: "rgba(59,130,246,0.5)",
                      color: "rgba(255,255,255,0.9)",
                    },
                  }}
                >
                  Enviar Resposta
                </Button>
              </Box>
            </AccordionActions>
          </Accordion>
        ))}
      </div>
      )}
    </div>
  );
}

