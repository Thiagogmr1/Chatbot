"use client";

import axios from "axios";
import React, { useEffect, useState } from "react";
import { Card, Box, List, ListItem, ListItemIcon, ListItemText, } from "@mui/material";
import IndeterminateCheckBoxRoundedIcon from "@mui/icons-material/IndeterminateCheckBoxRounded";
import CheckBoxRoundedIcon from "@mui/icons-material/CheckBoxRounded";
import DisabledByDefaultRoundedIcon from "@mui/icons-material/DisabledByDefaultRounded";
import Swal from "sweetalert2";

// import NavBar from "../components/NavBar/page";
import Message from "components/CaixaDeMensagem";
import DetalhesAluno from "components/DetalhesDoAluno";
import type { Aluno, Pergunta } from "types/legacy";
import PerguntasEmAtendimento from "components/PerguntasEmAtendimento";
import { filtrarAlunos } from "utils/filtroAlunos";

export default function Dashboard() {
  const menuItems = [
    {
      text: "(09:15 - 10:00) - Alex Alex Desatoff",
      icon: <CheckBoxRoundedIcon sx={{ color: "green" }} />,
    },
    {
      text: "(10:20 - 11:00) - Amanda Martins de Andrade",
      icon: <CheckBoxRoundedIcon sx={{ color: "green" }} />,
    },
    {
      text: "(11:00 - 12:00) - Thiago Gabriel Marques Rodrigues",
      icon: <DisabledByDefaultRoundedIcon sx={{ color: "red" }} />,
    },
    {
      text: "(15:30 - 16:30) - Guilherme Quaglio e Silva",
      icon: <CheckBoxRoundedIcon sx={{ color: "green" }} />,
    },
    {
      text: "(17:20 - 18:00) - Luís Gustavo Mendonça Paiva",
      icon: <IndeterminateCheckBoxRoundedIcon color="primary" />,
    },
    {
      text: "(19:10 - 20:00) - Arthur Gabriel Peruchi Trindade",
      icon: <IndeterminateCheckBoxRoundedIcon color="primary" />,
    },
  ];

  // ===== STATES (source of truth) =====
  const [buscaPendentes, setBuscaPendentes] = useState<string>("");
  const [buscaAtendimento, setBuscaAtendimento] = useState<string>("");

  const handleBuscaPendentesChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setBuscaPendentes(e.target.value);
  };

  const handleBuscaAtendimentoChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setBuscaAtendimento(e.target.value);
  };

  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);

  const [pendentes, setPendentes] = useState<Pergunta[]>([]);

  const [emAtendimento, setEmAtendimento] = useState<Pergunta[]>([]);

  const pendentesFiltrados = pendentes.filter(
    (p) => filtrarAlunos([p.aluno], buscaPendentes).length > 0
  );

  const emAtendimentoFiltrados = emAtendimento.filter(
    (p) => filtrarAlunos([p.aluno], buscaAtendimento).length > 0
  );

  const [expandedPendente, setExpandedPendente] = useState<number | null>(null);
  const [expandedAtendimento, setExpandedAtendimento] = useState<number | null>(
    null
  );

  const [respostas, setRespostas] = useState<{ [id: number]: string }>({});

  // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!! VERIFICAR ESSA PARTE !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
  // useEffect para buscar perguntas pendentes ao montar o componente
  useEffect(() => {
    async function fetchPendentes() {
      try {
        const response = await axios.get("http://localhost:3001/ainda-nao-definido"); 
        setPendentes(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error("Erro ao buscar pendentes:", error);
      }
    }

    fetchPendentes();
  }, []);

  // ===== handlers =====
  const handleChangeResposta = (id: number, value: string) => {
    setRespostas((prev) => ({ ...prev, [id]: value }));
  };

  /*
   * Confirma e move a pergunta do array `pendentes` para `emAtendimento`.
   * Essa função é chamada pelo Message via onRequestMovePergunta(id).
   */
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

    // 1. Captura a resposta digitada
    const resposta = respostas[id];
    if (!resposta || resposta.trim() === "") {
      await Swal.fire({
        title: "Erro",
        text: "Você precisa escrever uma resposta antes de enviar!",
        icon: "error",
        confirmButtonColor: "#102553",
      });
      return;
    }

    // 2. Move a pergunta para "em atendimento"
    if (!pergunta) return;

    setPendentes((prev) => prev.filter((p) => p.id !== id));
    setEmAtendimento((prev) => [
      ...prev,
      { ...pergunta, resposta: [resposta] },
    ]);

    // 3. Limpa a resposta
    setRespostas((prev) => {
      const novas = { ...prev };
      delete novas[id];
      return novas;
    });

    // 4. Limpa o aluno selecionado
    setAlunoSelecionado(null);

    // 5. Fecha acordeões abertos
    setExpandedPendente(null);
    setExpandedAtendimento(null);

    // 6. Pop-up de sucesso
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

  function adicionarResposta(perguntaId: number) {
    const novaResposta = respostas[perguntaId]?.trim();
    if (!novaResposta) return;

    setEmAtendimento((prev) =>
      prev.map((p) =>
        p.id === perguntaId
          ? {
              ...p,
              resposta: p.resposta
                ? [...p.resposta, novaResposta]
                : [novaResposta],
            }
          : p
      )
    );

    setRespostas((prev) => ({ ...prev, [perguntaId]: "" }));
  }

  return (
    <>
      {/* <NavBar /> */}

      <Box className="flex flex-row">
        {/* COLUNA ESQUERDA */}
        <Box className="flex flex-col h-full w-1/2">
          <Card className="w-full p-[1%] mt-[81px] ml-[29px] rounded-md drop-shadow-md">
            <h1 className="text-lg font-extrabold mb-[1%] ml-[10px]">
              Bem vindo(a) ao Dashboard!
            </h1>
            <p className="text-sm font-normal text-[#4B5563] ml-[10px]">
              Aqui você encontra as perguntas pendentes e em atendimento, e pode
              acompanhar outras informações importantes.
            </p>
          </Card>

          <Card className="flex items-stretch w-full p-[1.1%] mt-[20px] ml-[29px] rounded-md drop-shadow-md">
            <h1 className="text-lg font-bold ml-[10px] mb-1 mt-1">
              Perguntas Pendentes
            </h1>
            <div className="flex items-center justify-center bg-primary text-white h-7 w-7 ml-[2%] mb-1 mt-1 rounded-md">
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
            onSelectAluno={setAlunoSelecionado}
            expandedPendente={expandedPendente}
            setExpandedPendente={setExpandedPendente}
            setExpandedAtendimento={setExpandedAtendimento}
          />
          <Card className="flex items-stretch w-full p-[1.1%] mt-[20px] ml-[29px] rounded-md drop-shadow-md">
            <h1 className="text-lg font-bold ml-[10px] mb-1 mt-1">
              Perguntas em Atendimento
            </h1>
            <div className="flex items-center justify-center bg-primary text-white h-7 w-7 ml-[2%] mb-1 mt-1 rounded-md">
              {emAtendimento.length}
            </div>
            <input
              type="search"
              placeholder="Buscar"
              value={buscaAtendimento}
              onChange={handleBuscaAtendimentoChange}
              className="w-[40%] ml-[255px] mr-[16px] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
            />
          </Card>

          {/* Lista de perguntas em atendimento */}
          <PerguntasEmAtendimento
            perguntas={emAtendimento}
            respostas={respostas}
            handleChangeResposta={handleChangeResposta}
            onSelectAluno={setAlunoSelecionado}
            expandedAtendimento={expandedAtendimento}
            setExpandedAtendimento={setExpandedAtendimento}
            setExpandedPendente={setExpandedPendente}
            adicionarResposta={adicionarResposta}
            buscaAtendimento={buscaAtendimento}
          />
        </Box>

        {/* COLUNA DIREITA */}
        <Box className="flex flex-col w-1/2">
          <Card className="w-510 p-[1%] mt-[81px] ml-[60px] mr-[29px] rounded-md drop-shadow-md">
            <DetalhesAluno aluno={alunoSelecionado} />
          </Card>

          <Card className="w-510 p-[1%] mt-[20px] ml-[60px] mr-[29px] rounded-md drop-shadow-md">
            <section className="flex border-b-4 border-white">
              <h1 className="text-lg font-extrabold ml-4">Reuniões do dia</h1>
              <div className="flex items-center justify-center bg-primary text-white mb-[1%] h-7 w-7 ml-[2%] rounded-md">
                6
              </div>
            </section>

            <List>
              {menuItems.map((item) => (
                <ListItem key={item.text}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text}></ListItemText>
                </ListItem>
              ))}
            </List>
          </Card>
        </Box>
      </Box>
    </>
  );
}
