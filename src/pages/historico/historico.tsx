"use client";

import { Box, Card, Modal } from "@mui/material";
import { useState } from "react";
import type { Aluno, Pergunta } from "types/legacy";
import { useAtendimento } from "../../contexts/AtendimentoContext";
import AtendimentosFinalizados from "components/AtendimentosFinalizados";
import DetalhesAluno from "components/DetalhesDoAluno";
import styles from "./historico.module.css";

export default function Historico() {
  const { atendimentosFinalizados } = useAtendimento();
  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);
  const [busca, setBusca] = useState("");

  // State do modal
  const [modalAberto, setModalAberto] = useState<Pergunta | null>(null);

  // Filtra atendimentos pelo nome do aluno
  const atendimentosFiltrados = atendimentosFinalizados.filter((a) =>
    a.aluno.nome.toLowerCase().includes(busca.toLowerCase())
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
            className="w-[40%] ml-[255px] mr-[16px] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
          />
        </Card>

        {/* Lista de atendimentos finalizados com modal */}
        <AtendimentosFinalizados
          atendimentosFinalizados={atendimentosFiltrados}
          alunoSelecionado={alunoSelecionado}
          onSelectAluno={setAlunoSelecionado}
          setOpenModal={setModalAberto} // aqui passa o setter do modal
        />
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
        <Box className="bg-white p-4 rounded-md m-auto max-w-3xl mt-20">
          {modalAberto && (
            <>
              <h2 className="text-lg font-bold">{modalAberto.aluno.nome}</h2>
              <p className="mt-2"><strong>Pergunta:</strong> {modalAberto.conteudo}</p>
              {modalAberto.resposta?.map((r, idx) => (
                <p key={idx} className="mt-2 text-gray-700">
                  <strong>Resposta {idx + 1}:</strong> {r}
                </p>
              ))}
            </>
          )}
        </Box>
      </Modal>
    </Box>
  );
}
