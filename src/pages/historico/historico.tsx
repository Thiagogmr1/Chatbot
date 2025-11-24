"use client";

import { Box, Card, Modal, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState } from "react";
import type { Aluno, Pergunta } from "types/legacy";
import { useAtendimento } from "../../contexts/AtendimentoContext";
import AtendimentosFinalizados from "components/AtendimentosFinalizados";
import filtrarAlunos  from "../../utils/Filtros/filtroAlunos";
import DetalhesAluno from "components/DetalhesDoAluno";
import styles from "./historico.module.css";

export default function Historico() {
  const { atendimentosFinalizados } = useAtendimento();
  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);
  const [busca, setBusca] = useState("");

  // State do modal
  const [modalAberto, setModalAberto] = useState<Pergunta | null>(null);

  // Filtra atendimentos pelo nome do aluno
  const atendimentosFiltrados = filtrarAlunos(
    atendimentosFinalizados.map(a => a.aluno), busca ).map(alunoFiltrado =>
    atendimentosFinalizados.find(a => a.aluno.matricula === alunoFiltrado.matricula)!
  );

  return (
    <Box className="flex flex-row h-full w-full">

      {/* COLUNA ESQUERDA */}
      <Box className="flex flex-col h-full w-1/2">
        {/* Card de boas-vindas */}
        <Card className={styles.cardBemVindoHistorico}>
          <p className="text-lg font-extrabold mb-[1%] ml-[10px]">
            Bem-vindo(a) ao Histórico!
          </p>
          <p className="text-sm font-normal text-[#4B5563] ml-[10px]">
            Aqui você encontra o registro das perguntas atendidas e o feedback dos alunos sobre o seu atendimento.
          </p>
        </Card>

        {/* Card de quantidade + barra de busca */}
        <Card className={styles.cardPerguntasFinalizadas}>
          <p className="text-lg font-extrabold ml-[10px] mb-1 mt-1 whitespace-nowrap">
            Atendimentos Finalizados
          </p>
          <div className="flex items-center justify-center bg-primary text-white h-7 w-7 ml-[2%] mb-1 mt-1 rounded-md">
            {atendimentosFiltrados.length}
          </div>

          <input
            type="search"
            placeholder="Buscar"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-[40%] ml-[260px] mr-[16px] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
          />
        </Card>

        {/* Lista de atendimentos finalizados com modal */}
        
        {busca.trim() !== "" && atendimentosFiltrados.length === 0 ? (
            <div className="ml-[40px] text-gray-500 text-sm mt-5">
            <Typography>
              Nenhum aluno encontrado.
            </Typography>
          </div>

          ) : (
            <AtendimentosFinalizados
              atendimentosFinalizados={atendimentosFiltrados}
              alunoSelecionado={alunoSelecionado}
              onSelectAluno={setAlunoSelecionado}
              setOpenModal={setModalAberto} // aqui passa o setter do modal
            />
          )}

      </Box>

      {/* COLUNA DIREITA */}
      <Box className="flex flex-col w-1/2">
        <Card className="w-95% p-[1%] mt-[81px] ml-[60px] mr-[29px] rounded-md drop-shadow-md">
          <DetalhesAluno aluno={alunoSelecionado} />
        </Card>
      </Box>

      {/* Modal de histórico completo */}
      <Modal
        open={!!modalAberto}
        onClose={() => setModalAberto(null)}
      >
        <Box
          className="bg-white p-8 rounded-2xl shadow-2xl m-auto max-w-3xl mt-24
                    transition-transform transform scale-95 animate-fadeIn"
          sx={{
            "@keyframes fadeIn": {
              "0%": { opacity: 0, transform: "scale(0.95)" },
              "100%": { opacity: 1, transform: "scale(1)" },
            },
            animation: "fadeIn 0.25s ease-out forwards",

            maxHeight: "80vh", // ✅ limite de altura da tela
            display: "flex",
            flexDirection: "column",
          }}
        >
          {modalAberto && (
            <>
              {/* ✅ Cabeçalho fixo */}
              <Box
                sx={{
                  position: "sticky",
                  top: 0,
                  backgroundColor: "#fff",
                  zIndex: 10,
                  paddingBottom: "10px",
                  display: "flex",
                  alignItems: "center",
                }}
                >
                <Box sx={{ position: "relative", width: "100%" }}>
                  <h2 className="text-lg -translate-y-1.5 font-bold">
                    {modalAberto.aluno.nome}
                  </h2>
                  <IconButton
                    onClick={() => setModalAberto(null)}
                    sx={{
                      color: "gray",
                      position: "absolute",
                      right: -12.5,
                      top: -14,
                    }}
                  >
                    <CloseIcon />
                  </IconButton>
                </Box>
              </Box>

              {/* ✅ Área rolável */}
              <Box
                sx={{
                  overflowY: "auto",
                  paddingRight: "8px",
                  maxHeight: "calc(80vh - 60px)", // 80vh - altura do header
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                {/* Primeira mensagem do aluno */}
                <Box
                  sx={{
                    alignSelf: "flex-start",
                    backgroundColor: "#e5e7eb",
                    color: "#000",
                    padding: "12px 16px",
                    borderRadius: "12px",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                    maxWidth: "70%",
                    wordWrap: "break-word",
                    whiteSpace: "pre-wrap",
                    mt: 2,
                  }}
                >
                      {modalAberto.conteudo}
                </Box>

                {/* Respostas */}
                {modalAberto.resposta?.map((r, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      alignSelf: r.remetente === "coordenador" ? "flex-end" : "flex-start",
                      backgroundColor: r.remetente === "coordenador" ? "#3b82f6" : "#e5e7eb",
                      color: r.remetente === "coordenador" ? "#fff" : "#000",
                      padding: "12px 16px",
                      borderRadius: "12px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
                      maxWidth: "70%",
                      wordWrap: "break-word",
                    }}
                  >
                    <strong>
                      {r.remetente === "coordenador" ? "Coordenador" : "Aluno"} :
                    </strong>{" "}

                    <br />{r.conteudo}
                    
                  </Box>
                ))}
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
}
