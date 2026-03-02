"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";
import { Card, Box } from "@mui/material";
import Swal from "sweetalert2";
import React from "react";
import styles from "./dashboard.module.css";
import Message from "components/CaixaDeMensagem";
import DetalhesAluno from "components/DetalhesDoAluno";
import PerguntasEmAtendimento from "components/PerguntasEmAtendimento";
import filtrarUsuarios from "../../utils/Filtros/filtroUsuarios";
import Pagination from "../../components/Paginacao";
import type { Aluno, Pergunta } from "types/legacy";
import { useAtendimento } from "../../contexts/AtendimentoContext";
import { USE_MOCKS } from "../../config/appConfig";
import api from "../../services/api";
import { chatSocket } from "../../features/chat/chat.socket";
import { mockPendentes } from "../../mocks/mockPendentes";
import { mockEmAtendimento } from "../../mocks/mockEmAtendimento";
import { logger } from "../../utils/Logger/logger";

export default function Dashboard() {

  const isMobile = useIsMobile();

  const {
    emAtendimento,
    setEmAtendimento,
    handleFinalizarAtendimento,
  } = useAtendimento();

  // ===== STATES =====
  const [pendentes, setPendentes] = useState<Pergunta[]>([]);
  const [respostas, setRespostas] = useState<{ [id: number]: string }>({});
  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);

  const [expandedPendente, setExpandedPendente] = useState<number | null>(null);
  const [expandedAtendimento, setExpandedAtendimento] = useState<number | null>(null);

  // ===== FILTERS =====
  const [buscaPendentes, setBuscaPendentes] = useState<string>("");
  const [buscaAtendimento, setBuscaAtendimento] = useState<string>("");

  // ===== FILTERED & SORTED =====
  const pendentesFiltrados = useMemo(() => {
    return pendentes.filter(
      (p) => 
        p.student &&
        p.status === "PENDING" &&
        filtrarUsuarios([p.student], buscaPendentes).length > 0
    );
  }, [pendentes, buscaPendentes]);

  const pendentesOrdenados = useMemo(() => {
    return [...pendentesFiltrados].sort((a, b) => {
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    });
  }, [pendentesFiltrados]);
    
  const emAtendimentoFiltrados = useMemo(() => {
    return emAtendimento.filter(
      (p) => 
        p.student && 
        p.status === "ONGOING" &&
        filtrarUsuarios([p.student], buscaAtendimento).length > 0
    ); 
  }, [emAtendimento, buscaAtendimento]);

  async function fetchTickets() {
    try {
      let allTickets: Pergunta[] = [];
      let page = 1;
      let hasMore = true;

      while (hasMore) {
        const response = await api.get("/tickets/list", {
          params: { page, limit: 10 }
        });
  
        const tickets: Pergunta[] = response.data.data;
        if (tickets.length === 0) {
          hasMore = false;
        } else {
          allTickets = [...allTickets, ...tickets];
          logger.log(`Página ${page} carregada, total de tickets: ${allTickets.length}`);
          page++;
        }
      }  

      const pendentes = allTickets.filter(t => t.status === "PENDING");
      const ongoing = allTickets.filter(t => t.status === "ONGOING");

      setPendentes(pendentes);
      setEmAtendimento(ongoing);

    } catch (error) {
      logger.error("Erro ao buscar tickets do backend:", error);
    }
  }

  // ======== Carregar dados iniciais ========
  useEffect(() => {
    if (USE_MOCKS) {
      logger.log("🔧 Modo MOCK ATIVADO");
      setPendentes(mockPendentes);
      setEmAtendimento(mockEmAtendimento);
      return;
    }

    // ======== Buscar pendentes do backend ========
    fetchTickets(); // busca inicial
    
    const interval = setInterval(() => {
      logger.log("⏰ Atualizando tickets...");
      fetchTickets();
    }, 15000); // Atualiza a cada 15 segundos

    return () => clearInterval(interval);
  }, []);

  const isAutoPageChangePendentes = useRef(false);
  const isAutoPageChangeAtendimento = useRef(false);

  // ======== Pagination de pendentes =======
  const [page, setPage] = React.useState(0);
  const rowsPerPage = isMobile ? 2 : 3;
  
  const totalItems = pendentesOrdenados.length;
  const totalPages = Math.ceil(totalItems / rowsPerPage);

  const paginatedPendentes = useMemo(() => {
    return pendentesOrdenados.slice(
      page * rowsPerPage,
      page * rowsPerPage + rowsPerPage
    );
  }, [pendentesOrdenados, page, rowsPerPage]);

  // Sempre resetar pagina quando o usuário faz uma busca
  useEffect(() => {
    setPage(0);
  }, [buscaPendentes]);

  useEffect(() => {
    setPageAtendimento(0);
  }, [buscaAtendimento]);

  // ======== Pagination de atendimento =======
  const [pageAtendimento, setPageAtendimento] = useState(0);
  const rowsPerPageAtendimento = isMobile ? 1 : 3;
  
  const totalItemsAtendimento = emAtendimentoFiltrados.length;
  const totalPagesAtendimento = Math.ceil(totalItemsAtendimento / rowsPerPageAtendimento);

  const paginatedEmAtendimento = useMemo(() => {
    return emAtendimentoFiltrados.slice(
      pageAtendimento * rowsPerPageAtendimento,
      pageAtendimento * rowsPerPageAtendimento + rowsPerPageAtendimento
    );
  }, [emAtendimentoFiltrados, pageAtendimento, rowsPerPageAtendimento]);

  // Ajusta página ao mudar rowsPerPage (redimensionar tela) - pendentes
  useEffect(() => {
    if (expandedPendente === null) return;
  
    // Salva o índice da pergunta expandida
    const index = pendentesOrdenados.findIndex(
      (p) => p.id === expandedPendente
    );
  
    if (index === -1) return;
  
    const newPage = Math.floor(index / rowsPerPage);
  
    // Atualiza a página se for diferente da atual
    if (newPage !== page) {
      isAutoPageChangePendentes.current = true;
      setPage(newPage);
    }
  }, [rowsPerPage]);

  // Ajusta página ao mudar rowsPerPage (redimensionar tela) - em atendimento
  useEffect(() => {
    if (expandedAtendimento === null) return;

    // Salva o índice da pergunta expandida
    const index = emAtendimentoFiltrados.findIndex(
      (p) => p.id === expandedAtendimento
    );

    if (index === -1) return;

    const newPage = Math.floor(index / rowsPerPageAtendimento);

    // Atualiza a página se for diferente da atual
    if (newPage !== pageAtendimento) {
      isAutoPageChangeAtendimento.current = true;
      setPageAtendimento(newPage);
    }
  }, [rowsPerPageAtendimento]);

  // Garante que a página de pendentes exista ao mudar layout (mobile -> desktop)
  useEffect(() => {
    if (page > totalPages - 1) {
      isAutoPageChangePendentes.current = true;
      setPage(
        Math.max(0, totalPages - 1)
      );
    }
  }, [rowsPerPage, totalPages]);

  // Garante que a página de atendimento exista ao mudar layout (mobile -> desktop)
  useEffect(() => {
    if (pageAtendimento > totalPagesAtendimento - 1) {
      isAutoPageChangeAtendimento.current = true;
      setPageAtendimento(
        Math.max(0, totalPagesAtendimento - 1)
      );
    }
  }, [rowsPerPageAtendimento, totalPagesAtendimento]);

  // Troca de página de pendentes
  useEffect(() => {
    if (isAutoPageChangePendentes.current) {
      isAutoPageChangePendentes.current = false;
      return;
    }
    if (expandedPendente !== null) {
      setExpandedPendente(null);      // fecha pergunta pendente
      setAlunoSelecionado(null);      // fecha card do aluno pendente
    }
  }, [page]);

  // Troca de página de em atendimento
  useEffect(() => {
    if (isAutoPageChangeAtendimento.current) {
      isAutoPageChangeAtendimento.current = false;
      return;
    }
    if (expandedAtendimento !== null) {
      setExpandedAtendimento(null);   // fecha pergunta em atendimento
      setAlunoSelecionado(null);      // fecha card do aluno em atendimento
    }
  }, [pageAtendimento]);

  /*
  // Registrar handlers do chat via socket
  useEffect(() => {
    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const token = user?.token || "";

    if (!token) return;
    const socket = connectSocket(token);

    // Registra os handlers para os eventos do chat (mensagem na fila, entregue, fechado, erro)
    const onConnect = () => {
      const unregister = registerChatHandlers({
        onMessage: (msg) => {
          logger.debug("[chat:queued]", msg);

          setEmAtendimento(prev => {
            return prev.map(ticket => {
              if (ticket.id !== msg.ticket_id) return ticket;
        
              const novaMensagem: Resposta = {
                remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
                conteudo: msg.body,
                timestamp: msg.sent_at,
                userSender: msg.userSender,
              };
        
              // evita duplicata
              const respostas = ticket.resposta ?? [];

              const jaExiste = respostas.some(
                r => r.timestamp === novaMensagem.timestamp && r.conteudo === novaMensagem.conteudo
              );
              if (jaExiste) return ticket;
        
              return {
                ...ticket,
                resposta: [...respostas, novaMensagem],
              };
            });
          });
        },
    
        onDelivered: ({ id }) => {
          setEmAtendimento((prev) =>
            prev.map((p) =>
              p.id === id ? { ...p, delivered: true } : p
            )
          );
    
          Swal.fire({
            title: "Resposta enviada!",
            text: "Mensagem entregue ao aluno.",
            icon: "success",
            timer: 1400,
            showConfirmButton: false,
          });
        },
    
        onClosed: ({ ticket_id }) => {
          setEmAtendimento((prev) =>
            prev.filter((p) => p.id !== ticket_id)
          );
        },
    
        onError: (err) => {
          Swal.fire("Erro", err.message, "error");
        },
      });
    
      return () => {
        unregister();
        try {
          getSocket().disconnect();
        } catch {}
      };
    };
  
    socket.once("connect", onConnect);
  
    return () => {
      socket.off("connect", onConnect);
    };
  }, []);  
  */

  // ======== Handlers ========
  const handleChangeResposta = (id: number, value: string) => {
      setRespostas((prev) => ({ ...prev, [id]: value }));
  };

  const handleFinalizarPerguntaMessage = async (pergunta: Pergunta) => {
    // Pop-up de confirmação
    const result = await Swal.fire({
      title: "Finalizar Atendimento",
      text: `Deseja finalizar o atendimento com ${pergunta.student?.name}?`,
      icon: "warning",
      iconColor: "#102553",
      showCancelButton: true,
      confirmButtonText: "Sim, finalizar",
      cancelButtonText: "Cancelar",
      confirmButtonColor: "#102553",
      width: "450px",
      didOpen: () => {
        const confirmBtn = Swal.getConfirmButton();
        const cancelBtn = Swal.getCancelButton();
        if (confirmBtn) confirmBtn.style.width = "140px";
        if (cancelBtn) cancelBtn.style.width = "140px";
      },
    });
  
    // Se o usuário cancelou, sai da função
    if (!result.isConfirmed) {
      return;
    }
  
    try {  
      // Fechar accordions
      setExpandedAtendimento(null);
      setExpandedPendente(null);
      
      // ⭐ 1. ATUALIZAR CONTEXT
      logger.log(`🔄 Chamando handleFinalizarAtendimento do context...`);
      handleFinalizarAtendimento(pergunta);
      
      // ⭐ 2. ATUALIZAR ESTADO LOCAL DE PENDENTES
      logger.log(`🔄 Removendo dos pendentes...`);
      setPendentes(prev => {
        const novo = prev.filter(p => p.id !== pergunta.id);
        logger.log(`   Pendentes: ${prev.length} → ${novo.length}`);
        return novo;
      });
      
      // ⭐ 3. ATUALIZAR ESTADO LOCAL DE EM ATENDIMENTO
      logger.log(`🔄 Removendo de emAtendimento...`);
      setEmAtendimento(prev => {
        const novo = prev.filter(p => p.id !== pergunta.id);
        logger.log(`   EmAtendimento: ${prev.length} → ${novo.length}`);
        return novo;
      });

      // ⭐ 4. LIMPAR RESPOSTA
      logger.log(`🔄 Limpando resposta do ticket ${pergunta.id}...`);
      setRespostas((prev) => {
        const novas = { ...prev };
        delete novas[pergunta.id];
        logger.log(`   Respostas restantes:`, Object.keys(novas).length);
        return novas;
      });
  
      // ⭐ 5. LIMPAR ALUNO SELECIONADO
      setAlunoSelecionado(null);
      logger.log(`✅ Aluno selecionado limpo`);
  
      // ⭐ 6. EMITIR EVENTO VIA SOCKET
      chatSocket.close(pergunta.id);

      /*
      // Mostrar mensagem de sucesso
      await Swal.fire({
        title: "Atendimento Finalizado!",
        text: `O atendimento com ${pergunta.student?.name} foi encerrado.`,
        icon: "success",
        iconColor: "#102553",
        timer: 2000,
        timerProgressBar: true,
        showConfirmButton: false,
      });
  
      logger.log(`✅ Ticket ${pergunta.id} finalizado com sucesso!`);
      */
    } catch (error) {
      logger.error(`❌ ERRO ao finalizar ticket ${pergunta.id}:`, error);
      
      await Swal.fire({
        title: "Erro",
        text: "Não foi possível finalizar o atendimento. Tente novamente.",
        icon: "error",
        confirmButtonColor: "#102553",
      });
    }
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

    adicionarResposta(id);

    // Remove dos pendentes e adiciona em atendimento
    setPendentes((prev) => prev.filter((p) => p.id !== id));
    setEmAtendimento((prev) => [
        ...prev,
      {
        ...pergunta,
        status: "ONGOING",
        resposta: [{ remetente: "coordenador", conteudo: resposta }],
      },
    ]);

    // Emite eventos via socket
    chatSocket.join(id);
    chatSocket.send(id, resposta);

    // Limpa a resposta
    setRespostas((prev) => {
      const novas = { ...prev };
      delete novas[id];
      return novas;
    });

    setAlunoSelecionado(null);
    setExpandedPendente(null);
    setExpandedAtendimento(null);

    /*
    await Swal.fire({
      title: "Resposta enviada!",
      text: "Sucesso! A resposta foi enviada ao aluno via Whatsapp.",
      icon: "success",
      iconColor: "#102553",
      timer: 1600,
      timerProgressBar: true,
      showConfirmButton: false,
    });
    */
  };

  const adicionarResposta = (perguntaId: number) => {
    const novaResposta = respostas[perguntaId]?.trim();
    if (!novaResposta) return;
  
    // Atualiza o estado local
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
  
    // Limpa o input
    setRespostas((prev) => ({ ...prev, [perguntaId]: ""}));
  };

  const confirmarEnvioResposta = async (perguntaId: number) => {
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
        Swal.getConfirmButton()!.style.width = "140px";
        Swal.getCancelButton()!.style.width = "140px";
      },
    });

    if (!result.isConfirmed) return;

    // Valida se a resposta está vazia
    const resposta = respostas[perguntaId]?.trim();
    if (!resposta) {
      await Swal.fire({
        title: "Erro",
        text: "Você precisa escrever uma resposta antes de enviar!",
        icon: "error",
        confirmButtonColor: "#102553",
      });
      return;
    }

    // Adiciona a resposta
    adicionarResposta(perguntaId);

    // Emite eventos via socket
    chatSocket.send(perguntaId, resposta);

    /*
    // Confirmação
    await Swal.fire({
      title: "Resposta enviada!",
      text: "Sucesso! A resposta foi enviada ao aluno via Whatsapp.",
      icon: "success",
      iconColor: "#102553",
      timer: 1600,
      timerProgressBar: true,
      showConfirmButton: false,
    });
    */
  };

  // ======== Render ========
  return (
      <Box className="flex flex-col md:flex-row pt-[59px] gap-4">
        {/* COLUNA ESQUERDA */}
        <Box className="flex flex-col w-full md:w-1/2">
          <Card className={styles.cardBemVindoDashboard}>
            <p className="text-lg font-extrabold mb-[1%]">
              Bem-vindo(a) ao Dashboard!
            </p>
            <p className="text-sm font-normal text-[#4B5563]">
              Aqui você encontra as perguntas pendentes e em atendimento, e pode acompanhar outras informações importantes.
            </p>
          </Card>

          <Card className={styles.cardPerguntasPendentes}>
            <div className="flex flex-col md:flex-row md:flex-wrap md:items-center w-full gap-2">
              
              <div className={`flex items-center gap-2 titleGroup`}>
                <p className="text-lg font-extrabold whitespace-nowrap">
                  Perguntas Pendentes
                </p>
                <div className="flex items-center justify-center bg-primary text-white h-7 rounded-md px-2 min-w-[28px]">
                  {pendentesFiltrados.length}
                </div>
              </div>

              <input
                type="search"
                placeholder="Buscar por nome ou matrícula"
                value={buscaPendentes}
                onChange={handleBuscaPendentesChange}
                className={`flex-1 min-w-[150px] md:ml-2 breakSearch bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm`}
              />

            </div>
          </Card>

          {/* Message recebe dados/handlers do Dashboard */}
          <Message
            pendentes={paginatedPendentes}
            totalPendentes={totalItems}
            perguntas={paginatedEmAtendimento} 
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

          {/* ===== PAGINAÇÃO DOS PENDENTES ===== */}
          <Pagination
            page={page}
            rowsPerPage={rowsPerPage}
            totalItems={totalItems}
            totalPages={totalPages}
            onPageChange={setPage}
          />

          <Card className={styles.cardPerguntasEmAtendimento}>
            <div className="flex flex-col md:flex-row md:flex-wrap md:items-center w-full gap-2">
             <div className={`flex items-center gap-2 titleGroup`}>
                <p className="text-lg font-extrabold whitespace-nowrap">
                  Perguntas em Atendimento
                </p>
                <div className="flex items-center justify-center bg-primary text-white h-7 rounded-md px-2 min-w-[28px]">
                  {emAtendimentoFiltrados.length}
                </div>
              </div>

              <input
                type="search"
                placeholder="Buscar por nome ou matrícula"
                value={buscaAtendimento}
                onChange={handleBuscaAtendimentoChange}
                className="flex-1 min-w-[150px] md:ml-2 breakSearch bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
          </Card>

          {/* Lista de perguntas em atendimento */}
          <PerguntasEmAtendimento
            perguntas={paginatedEmAtendimento}
            respostas={respostas}
            handleChangeResposta={handleChangeResposta}
            onSelectAluno={setAlunoSelecionado}
            expandedAtendimento={expandedAtendimento}
            setExpandedAtendimento={setExpandedAtendimento}
            setExpandedPendente={setExpandedPendente}
            confirmarEnvioResposta={confirmarEnvioResposta}
            adicionarResposta={adicionarResposta}
            buscaAtendimento={buscaAtendimento}
            onFinalizarAtendimento={handleFinalizarPerguntaMessage}
          />

          {/* ===== PAGINAÇÃO DOS ATENDIMENTOS ===== */}
          <Pagination
            page={pageAtendimento}
            rowsPerPage={rowsPerPageAtendimento}
            totalItems={totalItemsAtendimento}
            totalPages={totalPagesAtendimento}
            onPageChange={setPageAtendimento}
          />
      </Box>
  
      {/* COLUNA DIREITA (desktop) */}
      {!isMobile && (
        <Box className="flex flex-col w-full md:w-1/2 md:pl-2 md:pr-2">
          <Card className={styles.cardDetalhesAluno}>
            <DetalhesAluno aluno={alunoSelecionado} />
          </Card>
        </Box>
      )}
    </Box>
  );
}