"use client";

import { Accordion, AccordionSummary, AccordionDetails, Button, TextField, Typography, Box, } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import  filtrarAlunos  from "../utils/filtroAlunos";
import type { Pergunta, Aluno } from "types/legacy";

interface Props {
  perguntas: Pergunta[];
  respostas: { [id: number]: string };
  handleChangeResposta: (id: number, value: string) => void;
  onSelectAluno: (aluno: Aluno | null) => void;
  expandedAtendimento: number | null;
  setExpandedAtendimento: (id: number | null) => void;
  setExpandedPendente: (id: number | null) => void;
  adicionarResposta: (perguntaId: number) => void;
  buscaAtendimento: string;
  onFinalizarAtendimento: (pergunta: Pergunta) => void; 
}

export default function PerguntasEmAtendimento({
  perguntas,
  respostas,
  handleChangeResposta,
  onSelectAluno,
  expandedAtendimento,
  setExpandedAtendimento,
  setExpandedPendente,
  adicionarResposta,
  buscaAtendimento,
  onFinalizarAtendimento,
}: Props) {
  
  // Filtra as perguntas de acordo com o termo de busca no nome do aluno
  const perguntasFiltradas = perguntas.filter(
    (p) => filtrarAlunos([p.aluno], buscaAtendimento).length > 0
  );

  return (
    <Box className="mt-2 ml-[29px] p-[1%] w-full rounded-md drop-shadow-md">
      {perguntasFiltradas.length === 0 ? (
        <Typography
          sx={{ ml: "1px", mt: 0.5 }}
          className="text-sm text-gray-500"
        >
          Não há perguntas em atendimento no momento.
        </Typography>
      ) : perguntasFiltradas.length === 0 ? (
        <Typography
          sx={{ ml: "1px", mt: 0.5 }}
          className="text-sm text-gray-500"
        >
          Nenhum aluno encontrado.
        </Typography>
      ) : (
        perguntasFiltradas.map((p) => (
          <Accordion
            key={p.id}
            expanded={expandedAtendimento === p.id}
            onChange={(_, isExpanded) => {
              setExpandedAtendimento(isExpanded ? p.id : null);
              if (isExpanded) {
                setExpandedPendente(null); // fecha pendentes
                onSelectAluno(p.aluno);
              } else {
                onSelectAluno(null);
              }
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography>
                <strong>{p.aluno.nome}</strong> • {p.topico} • {p.data} {p.hora}
              </Typography>
            </AccordionSummary>

            <AccordionDetails>
              <Typography variant="body2">
                <strong>Pergunta:</strong> {p.conteudo}
              </Typography>

              {/* Exibe todas as respostas */}
              {p.resposta &&
                Array.isArray(p.resposta) &&
                p.resposta.map((r, idx) => (
                  <Typography
                    key={idx}
                    variant="body2"
                    className="mt-2"
                    color="textSecondary"
                  >
                    <strong>Resposta {idx + 1}:</strong> {r}
                  </Typography>
                ))}

              {/* Caixa de texto para nova resposta */}
              <TextField
                fullWidth
                variant="outlined"
                value={respostas[p.id] || ""}
                onChange={(e) => handleChangeResposta(p.id, e.target.value)}
                placeholder="Digite sua nova resposta..."
                multiline
                rows={3}
                className="mt-2"
              />

              {/* Botão para enviar nova resposta */}
              <Button
                disabled={!respostas[p.id] || respostas[p.id].trim() === ""}
                onClick={() => {
                  adicionarResposta(p.id);
                }}
                className="mt-2"
              >
                Enviar outra Resposta
              </Button>

              <Button
                color="secondary"
                variant="outlined"
                className="mt-2"
                onClick={() => onFinalizarAtendimento(p)}
              >
                Finalizar Atendimento
              </Button>

            </AccordionDetails>
          </Accordion>
        ))
      )}
    </Box>
  );
}
