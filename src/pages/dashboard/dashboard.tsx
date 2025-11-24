"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { Card, Box } from "@mui/material";
import Swal from "sweetalert2";

import styles from "./dashboard.module.css";
import Message from "components/CaixaDeMensagem";
import DetalhesAluno from "components/DetalhesDoAluno";
import PerguntasEmAtendimento from "components/PerguntasEmAtendimento";
import  filtrarAlunos  from "../../utils/Filtros/filtroAlunos";
import type { Aluno, Pergunta } from "types/legacy";
import { useAtendimento } from "../../contexts/AtendimentoContext";
import { mockPendentes } from "../../mocks/pendentes";

export default function Dashboard() {
  const {
    emAtendimento,
    setEmAtendimento,
    atendimentosFinalizados,
    setAtendimentosFinalizados,
    handleFinalizarAtendimento,
  } = useAtendimento();


  // ===== STATES =====
    const [pendentes, setPendentes] = useState<Pergunta[]>([]);
    const [respostas, setRespostas] = useState<{ [id: number]: string }>({});
    const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);

    const [expandedPendente, setExpandedPendente] = useState<number | null>(null);
    const [expandedAtendimento, setExpandedAtendimento] = useState<number | null>(
      null
  );


  // ===== FILTERS =====
    const [buscaPendentes, setBuscaPendentes] = useState<string>("");
    const [buscaAtendimento, setBuscaAtendimento] = useState<string>("");

    const pendentesFiltrados = pendentes.filter(
      (p) => filtrarAlunos([p.aluno], buscaPendentes).length > 0
  );

    const emAtendimentoFiltrados = emAtendimento.filter(
      (p) => filtrarAlunos([p.aluno], buscaAtendimento).length > 0
  );


  // ======== LocalStorage persistence ========
  useEffect(() => {
    localStorage.setItem("pendentes", JSON.stringify(pendentes));
  }, [pendentes]);

  useEffect(() => {
    localStorage.setItem("emAtendimento", JSON.stringify(emAtendimento));
  }, [emAtendimento]);

  useEffect(() => {
    localStorage.setItem(
      "atendimentosFinalizados",
      JSON.stringify(atendimentosFinalizados)
    );
  }, [atendimentosFinalizados]);


  // ======== Carregar dados iniciais ========
  useEffect(() => {
    const pendentesSalvos = JSON.parse(
      localStorage.getItem("pendentes") || "[]"
    );
    const emAtendimentoSalvos = JSON.parse(
      localStorage.getItem("emAtendimento") || "[]"
    );
    const finalizadosSalvos = JSON.parse(
      localStorage.getItem("atendimentosFinalizados") || "[]"
    );

    setEmAtendimento(emAtendimentoSalvos);
    setAtendimentosFinalizados(finalizadosSalvos);


// Atualiza a lista de pendentes com base nas perguntas salvas,
// ou gera uma nova lista filtrando as que não estão finalizadas nem em atendimento.
    const mockFiltrado = mockPendentes.filter(
      (p) =>
        !finalizadosSalvos.some((f: Pergunta) => f.id === p.id) &&
        !emAtendimentoSalvos.some((e: Pergunta) => e.id === p.id)
    );

    setPendentes(pendentesSalvos.length > 0 ? pendentesSalvos : mockFiltrado);
    

    // ======== Buscar pendentes do backend ========
    async function fetchPendentes() {
      try {
        const response = await axios.get("http://localhost:3001/tickets"); 
        if (Array.isArray(response.data) && response.data.length > 0) {
          setPendentes(response.data);
        }
      } catch (error) {
        console.error("Erro ao buscar pendentes, usando mocks:", error);
        // Mantém os dados mockados já carregados
      }
    }

    fetchPendentes();
  }, []);

  // ======== Handlers ========
  const handleChangeResposta = (id: number, value: string) => {
      setRespostas((prev) => ({ ...prev, [id]: value }));
  };

  const handleFinalizarPerguntaMessage = (pergunta: Pergunta) => {
    setExpandedAtendimento(null);
    setExpandedPendente(null);

    handleFinalizarAtendimento(pergunta);

    setRespostas((prev) => {
      const novas = { ...prev };
      delete novas[pergunta.id];
      return novas;
    });

    setAlunoSelecionado(null);
  };

  const handleBuscaPendentesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBuscaPendentes(e.target.value);
  };

  const handleBuscaAtendimentoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBuscaAtendimento(e.target.value);
  };

  const confirmAndMovePergunta = async (id: number) => {
    const pergunta = pendentes.find((p) => p.id === id);
    if (!pergunta) return;

    const result = await Swal.fire({
      title: "Confirmar envio da resposta?",
      text: "Você tem certeza? Após o envio, sua resposta não poderá mais ser editada ou apagada.",
      confirmButtonText: "Enviar",
      confirmButtonColor: "#102553",
      icon: "warning",
      iconColor: "#102553",
      showCancelButton: true,
      cancelButtonText: "Cancelar",

      didOpen: () => {
        const confirmBtn = Swal.getConfirmButton();
          if (confirmBtn) confirmBtn.style.width = "140px";
        const cancelBtn = Swal.getCancelButton();
          if (cancelBtn) cancelBtn.style.width = "140px";
        },
    });

    if (!result.isConfirmed) return;

    const resposta = respostas[id];
    if (!resposta || resposta.trim() === "") { await Swal.fire({
        title: "Erro",
        text: "Você precisa escrever uma resposta antes de enviar!",
        icon: "error",
        confirmButtonColor: "#102553",
      });
      return;
    }

      setPendentes((prev) => prev.filter((p) => p.id !== id));
      setEmAtendimento((prev) => [
        ...prev,
      {
        ...pergunta,
        resposta: [{ remetente: "coordenador", conteudo: resposta }],
      },
    ]);

      setRespostas((prev) => {
        const novas = { ...prev };
        delete novas[id];
        return novas;
    });

      setAlunoSelecionado(null);
      setExpandedPendente(null);
      setExpandedAtendimento(null);

    await Swal.fire({
      title: "Resposta enviada!",
      text: "Sucesso! A resposta foi enviada ao aluno via Whatsapp.",
      icon: "success",
      iconColor: "#102553",
      timer: 1600,
      timerProgressBar: true,
      showConfirmButton: false,
    });
  };

  const adicionarResposta = (perguntaId: number) => {
    const novaResposta = respostas[perguntaId]?.trim();
    if (!novaResposta) return;

    setEmAtendimento((prev) =>
      prev.map((p) =>
        p.id === perguntaId
          ? {
              ...p,
              resposta: p.resposta
                ? [
                    ...p.resposta,
                    { remetente: "coordenador", conteudo: novaResposta },
                  ]
                : [{ remetente: "coordenador", conteudo: novaResposta }],
            }
          : p
      )
    );

    setRespostas((prev) => ({ ...prev, [perguntaId]: "" }));
  };

  // ======== Render ========
  return (
      <Box className="flex flex-row">
        {/* COLUNA ESQUERDA */}
        <Box className="flex flex-col h-full w-1/2">
          <Card className={styles.cardBemVindoDashboard}>
            <p className="text-lg font-extrabold mb-[1%] ml-[10px]">
              Bem-vindo(a) ao Dashboard!
            </p>
            <p className="text-sm font-normal text-[#4B5563] ml-[10px]">
              Aqui você encontra as perguntas pendentes e em atendimento, e pode acompanhar outras informações importantes.
            </p>
          </Card>

          <Card className={styles.cardPerguntasPendentes}>
            <p className="text-lg font-extrabold ml-[10px] mb-1 mt-1 whitespace-nowrap">
              Perguntas Pendentes
            </p>
            <div className="flex items-center justify-center bg-primary text-white h-7 ml-[2%] mb-1 mt-1 rounded-md px-2 min-w-[28px]">
              {pendentes.length}
            </div>

            <input
              type="search"
              placeholder="Buscar"
              value={buscaPendentes}
              onChange={handleBuscaPendentesChange}
              className="w-[40%] ml-[305px] mr-[16px] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
            />
          </Card>

          {/* Message recebe dados/handlers do Dashboard */}
          <Message
            pendentes={pendentesFiltrados}
            totalPendentes={pendentes.length}
            perguntas={emAtendimentoFiltrados} 
            totalEmAtendimento={emAtendimento.length} 
            respostas={respostas}
            onChangeResposta={handleChangeResposta}
            onRequestMovePergunta={confirmAndMovePergunta}
            onFinalizarAtendimento={handleFinalizarPerguntaMessage}
            onSelectAluno={setAlunoSelecionado}
            expandedPendente={expandedPendente}
            setExpandedPendente={setExpandedPendente}
            setExpandedAtendimento={setExpandedAtendimento}
          />
          <Card className="flex items-stretch w-full p-[1.1%] ml-[29px] rounded-md drop-shadow-md">
            <p className="text-lg font-extrabold ml-[10px] mb-1 mt-1 whitespace-nowrap">
              Perguntas em Atendimento
            </p>
            <div className="flex items-center justify-center bg-primary text-white h-7 ml-[2%] mb-1 mt-1 rounded-md px-2 min-w-[28px]">
              {emAtendimento.length}
            </div>
            <input
              type="search"
              placeholder="Buscar"
              value={buscaAtendimento}
              onChange={handleBuscaAtendimentoChange}
              className="w-[40%] ml-[248px] mr-[16px] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
            />
          </Card>

          {/* Lista de perguntas em atendimento */}
          <PerguntasEmAtendimento
            perguntas={emAtendimento}
            setEmAtendimento={setEmAtendimento}
            respostas={respostas}
            handleChangeResposta={handleChangeResposta}
            onSelectAluno={setAlunoSelecionado}
            expandedAtendimento={expandedAtendimento}
            setExpandedAtendimento={setExpandedAtendimento}
            setExpandedPendente={setExpandedPendente}
            adicionarResposta={adicionarResposta}
            buscaAtendimento={buscaAtendimento}
            onFinalizarAtendimento={handleFinalizarPerguntaMessage}
          />
      </Box>

      <Box className="flex flex-col w-1/2">
        <Card className="w-95% p-[1%] mt-[81px] ml-[60px] mr-[29px] rounded-md drop-shadow-md">
          <DetalhesAluno aluno={alunoSelecionado} />
        </Card>
      </Box>
    </Box>
  );
}