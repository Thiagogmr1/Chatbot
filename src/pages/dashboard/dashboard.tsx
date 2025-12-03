"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { Card, Box } from "@mui/material";
import Swal from "sweetalert2";
import React from "react";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";

import styles from "./dashboard.module.css";
import Message from "components/CaixaDeMensagem";
import DetalhesAluno from "components/DetalhesDoAluno";
import PerguntasEmAtendimento from "components/PerguntasEmAtendimento";
import filtrarUsuarios from "../../utils/Filtros/filtroUsuarios";
import type { Aluno, Pergunta } from "types/legacy";
import { useAtendimento } from "../../contexts/AtendimentoContext";
import { useMemo } from "react";
// import { mockPendentes } from "../../mocks/pendentes";
import { connectSocket } from "../../services/socket";
import { getSocket } from "../../services/socket";

// Tipo de resposta das mensagens do ticket
interface Resposta {
  remetente: "aluno" | "coordenador";
  conteudo: string;
}

export default function Dashboard() {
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

  // ===== FLAG PARA MOCKS =====
  const USE_MOCKS = false;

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

  // ======== Carregar dados iniciais ========
  useEffect(() => {
    if (USE_MOCKS) {
      console.log("🔧 Modo MOCK ATIVADO");
      // setPendentes(mockPendentes);
      return;
    }
    // ======== Buscar pendentes do backend ========
    async function fetchPendentes() {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';

      try {
        const response = await axios.get("http://localhost:3001/tickets/list", {
          headers: { Authorization: `Bearer ${token}` }
        });
  
        const tickets = response.data?.data || [];
        setPendentes(tickets);
        console.log("Tickets recebidos do backend:", tickets);

      } catch (error) {
        console.error("Erro ao buscar pendentes do backend:", error);
      }
    }
  
    fetchPendentes();
  }, []);

  // ======== Conexão com o socket ========
  useEffect(() => {
    if (USE_MOCKS) return; // Não conectar socket se estiver em modo mocks

    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;
    const token = user?.token || '';

    const socket = connectSocket(token);

    // Entrar na sala de tickets gerais
    socket.emit("tickets:join");
  
    const handleChatNew = (message: any) => {      
      const msg = Array.isArray(message) ? message[0] : message;
      const ticketId = msg.ticket_id || msg.ticketId || msg.ticket?.id;
      const messageBody = msg.body || msg.content || msg.message || msg.text;
      
      if (!ticketId) {
        console.error("❌ Ticket ID não encontrado na mensagem:", msg);
        return;
      }
      
      // Determinar remetente
      let remetente: "aluno" | "coordenador" = "aluno";
      if (msg.direction === "SENT" || msg.sender === "coordenador" || msg.sender === "coordinator") {
        remetente = "coordenador";
      }
      
      const novaResposta: Resposta = {
        remetente,
        conteudo: messageBody || "Mensagem sem conteúdo",
      };
      
      console.log(`✅ Adicionando mensagem ao ticket ${ticketId}: ${remetente}: ${messageBody}`);
      
      // Atualizar ESTRUTURAS COMPLETAS para forçar rerender
      setEmAtendimento(prev => {
        const ticketIndex = prev.findIndex(t => t.id === ticketId);
        if (ticketIndex === -1) return prev;
        
        const newTickets = [...prev];
        const ticketToUpdate = { ...newTickets[ticketIndex] };
        
        // Criar novo array de respostas
        ticketToUpdate.resposta = [
          ...(ticketToUpdate.resposta || []),
          novaResposta
        ];
        
        newTickets[ticketIndex] = ticketToUpdate;
        console.log(`🔄 Atualizado emAtendimento - ticket ${ticketId} tem agora ${ticketToUpdate.resposta.length} respostas`);
        return newTickets;
      });
      
      // Atualizar também pendentes se o ticket estiver lá
      setPendentes(prev => {
        const ticketIndex = prev.findIndex(t => t.id === ticketId);
        if (ticketIndex === -1) return prev;
        
        const newTickets = [...prev];
        const ticketToUpdate = { ...newTickets[ticketIndex] };
        
        ticketToUpdate.resposta = [
          ...(ticketToUpdate.resposta || []),
          novaResposta
        ];
        
        newTickets[ticketIndex] = ticketToUpdate;
        console.log(`🔄 Atualizado pendentes - ticket ${ticketId} tem agora ${ticketToUpdate.resposta.length} respostas`);
        return newTickets;
      });
    };

    // Handler similar para mensagens enfileiradas
    const handleChatQueued = (message: any) => {
      console.log("Mensagem enfileirada:", message);
      handleChatNew(message); // Tratar da mesma forma
    };

    const handleChatReceive = (message: any) => {
      console.log("💬 [SOCKET] Mensagem recebida do WhatsApp via chat:receive:", message);
    
      const msg = Array.isArray(message) ? message[0] : message;
      const ticketId = msg.ticket_id || msg.ticketId;
    
      if (!ticketId) {
        console.error("❌ Ticket ID ausente em chat:receive:", msg);
        return;
      }
    
      const novaResposta: Resposta = {
        remetente: "aluno",
        conteudo: msg.body || msg.content || msg.message
      };
    
      // Atualiza tickets em atendimento
      setEmAtendimento(prev => {
        const index = prev.findIndex(t => t.id === ticketId);
        if (index === -1) return prev;
    
        const clone = [...prev];
        clone[index] = {
          ...clone[index],
          resposta: [...(clone[index].resposta || []), novaResposta]
        };
        return clone;
      });
    };

    // ===== Handlers nomeados =====
    const handleConnect = () => {
      // console.log("Conectado ao socket no Dashboard!", socket.id);
    };

    const handleTicketCreated = (newTicket: Pergunta) => {
      console.log("🎫 [SOCKET] Novo ticket recebido via ticket:created:", newTicket);
      
      // Verificar se já existe para evitar duplicatas
      setPendentes(prev => {
        const exists = prev.some(t => t.id === newTicket.id);
        if (exists) {
          console.log("⚠️ Ticket já existe, ignorando duplicata");
          return prev;
        }
        
        // Garantir que o ticket tenha a estrutura correta
        const ticketComRespostas = {
          ...newTicket,
          resposta: newTicket.resposta || []
        };
        
        console.log("✅ Adicionando novo ticket. Total agora:", prev.length + 1);
        
        // Forçar rerender criando nova array
        return [...prev, ticketComRespostas];
      });
    };

    const handleTicketUpdated = (updatedTicket: Pergunta) => {
      console.log("🔄 [SOCKET] Ticket atualizado:", updatedTicket.id);
      
      // Substituir completamente os tickets (nova referência)
      setPendentes(prev => 
        prev.map(t => 
          t.id === updatedTicket.id 
            ? { ...updatedTicket, resposta: updatedTicket.resposta || [] }
            : t
        )
      );
      
      setEmAtendimento(prev => 
        prev.map(t => 
          t.id === updatedTicket.id 
            ? { ...updatedTicket, resposta: updatedTicket.resposta || [] }
            : t
        )
      );
    };

    const handleTicketClosed = (closedTicket: Pergunta) => {
      setPendentes(prev => prev.filter(t => t.id !== closedTicket.id));
      setEmAtendimento(prev => prev.filter(t => t.id !== closedTicket.id));
    };

    const handleDisconnect = (reason: string) => {
      console.warn("Socket desconectado:", reason);
    };

    // ===== Registrando os handlers =====
    socket.on("connect", handleConnect);
    socket.on("ticket:created", handleTicketCreated);
    socket.on("ticket:updated", handleTicketUpdated);
    socket.on("chat:receive", handleChatReceive);
    socket.on("ticket:closed", handleTicketClosed);
    socket.on("chat:queued", handleChatQueued);
    socket.on("disconnect", handleDisconnect);
    

    // ===== Cleanup =====
    return () => {
      socket.off("connect", handleConnect);
      socket.off("ticket:created", handleTicketCreated);
      socket.off("ticket:updated", handleTicketUpdated);
      socket.off("chat:receive", handleChatReceive);
      socket.off("ticket:closed", handleTicketClosed);
      socket.off("chat:queued", handleChatQueued);
      socket.off("disconnect", handleDisconnect);
    };
  }, []);

  // ======== Pagination de pendentes =======
  const [page, setPage] = React.useState(0);
  const rowsPerPage = 3;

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
    setPage(0);
  }, [buscaAtendimento]);

  // ======== Pagination de atendimento =======
  const [pageAtendimento, setPageAtendimento] = useState(0);
  const rowsPerPageAtendimento = 3;

  const totalItemsAtendimento = emAtendimentoFiltrados.length;
  const totalPagesAtendimento = Math.ceil(totalItemsAtendimento / rowsPerPageAtendimento);

  const paginatedEmAtendimento = useMemo(() => {
    return emAtendimentoFiltrados.slice(
      pageAtendimento * rowsPerPageAtendimento,
      pageAtendimento * rowsPerPageAtendimento + rowsPerPageAtendimento
    );
  }, [emAtendimentoFiltrados, pageAtendimento, rowsPerPageAtendimento]);

  // Troca de página de pendentes
  useEffect(() => {
    if (expandedPendente !== null) {
      setExpandedPendente(null);      // fecha pergunta pendente
      setAlunoSelecionado(null);      // fecha card do aluno pendente
    }
  }, [page]);

  // Troca de página de em atendimento
  useEffect(() => {
    if (expandedAtendimento !== null) {
      setExpandedAtendimento(null);   // fecha pergunta em atendimento
      setAlunoSelecionado(null);      // fecha card do aluno em atendimento
    }
  }, [pageAtendimento]);


  useEffect(() => {
    console.log("📊 [MONITOR] Estado emAtendimento (context) atualizado:", 
      emAtendimento.length, "tickets");
    console.log("   Tickets:", emAtendimento.map(t => ({ 
      id: t.id, 
      aluno: t.student?.name,
      status: t.status 
    })));
  }, [emAtendimento]);
  
  useEffect(() => {
    console.log("📊 [MONITOR] Estado pendentes atualizado:", 
      pendentes.length, "tickets");
  }, [pendentes]);
  
  useEffect(() => {
    console.log("📊 [MONITOR] Estado emAtendimentoLocal atualizado:", 
      emAtendimento.length, "tickets");
  }, [emAtendimento]);

  // ======== Handlers ========
  const handleChangeResposta = (id: number, value: string) => {
      setRespostas((prev) => ({ ...prev, [id]: value }));
  };

  const handleFinalizarPerguntaMessage = async (pergunta: Pergunta) => {
    console.log(`🎯 INICIANDO finalização do ticket ${pergunta.id}`);
    console.log(`👤 Aluno: ${pergunta.student?.name}`);
    console.log(`📊 Estado atual - emAtendimento:`, emAtendimento.length);
    console.log(`📊 Estado atual - pendentes:`, pendentes.length);
    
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
      console.log("❌ Usuário cancelou a finalização");
      return;
    }
  
    try {
      // Emitir evento para o backend via socket
      const userString = localStorage.getItem("user");
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || "";
  
      console.log(`🔌 Token disponível:`, !!token);
      
      // Use getSocket() em vez de connectSocket() para reutilizar conexão
      const socket = getSocket();
      console.log(`🔌 Socket conectado:`, socket.connected);
      console.log(`📤 Emitindo ticket:close para ticket_id: ${pergunta.id}`);
      
      socket.emit("chat:close", { ticket_id: pergunta.id });
  
      // ⭐ LOG ANTES DE ATUALIZAR ESTADOS
      console.log(`🗑️ Removendo ticket ${pergunta.id} dos estados:`);
      console.log(`   - do Context (via handleFinalizarAtendimento)`);
      console.log(`   - do estado local pendentes`);
      
      // Fechar accordions
      setExpandedAtendimento(null);
      setExpandedPendente(null);
      
      // ⭐ 1. ATUALIZAR CONTEXT
      console.log(`🔄 Chamando handleFinalizarAtendimento do context...`);
      handleFinalizarAtendimento(pergunta);
      
      // ⭐ 2. ATUALIZAR ESTADO LOCAL DE PENDENTES
      console.log(`🔄 Removendo dos pendentes...`);
      setPendentes(prev => {
        const novo = prev.filter(p => p.id !== pergunta.id);
        console.log(`   Pendentes: ${prev.length} → ${novo.length}`);
        return novo;
      });
      
      // ⭐ 3. ATUALIZAR ESTADO LOCAL DE EM ATENDIMENTO
      console.log(`🔄 Removendo de emAtendimento...`);
      setEmAtendimento(prev => {
        const novo = prev.filter(p => p.id !== pergunta.id);
        console.log(`   EmAtendimento: ${prev.length} → ${novo.length}`);
        return novo;
      });

      // ⭐ 4. LIMPAR RESPOSTA
      console.log(`🔄 Limpando resposta do ticket ${pergunta.id}...`);
      setRespostas((prev) => {
        const novas = { ...prev };
        delete novas[pergunta.id];
        console.log(`   Respostas restantes:`, Object.keys(novas).length);
        return novas;
      });
  
      // ⭐ 5. LIMPAR ALUNO SELECIONADO
      setAlunoSelecionado(null);
      console.log(`✅ Aluno selecionado limpo`);
  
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
  
      console.log(`✅ Ticket ${pergunta.id} finalizado com sucesso!`);
      
    } catch (error) {
      console.error(`❌ ERRO ao finalizar ticket ${pergunta.id}:`, error);
      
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

    // Verifique se o socket está conectado
    let socket = getSocket();

    if (!socket.connected) {
      // Tentativa de reconexão
      await Swal.fire({
        title: "Reconectando...",
        text: "Tentando restabelecer conexão com o servidor.",
        icon: "info",
        confirmButtonColor: "#102553",
      });

      socket.connect();

      // Espera até reconectar ou falhar
      const reconectou = await new Promise<boolean>((resolve) => {
        const timeout = setTimeout(() => resolve(false), 5000);

        socket.once("connect", () => {
          clearTimeout(timeout);
          resolve(true);
        });

        socket.once("connect_error", () => {
          clearTimeout(timeout);
          resolve(false);
        });
      });

      if (!reconectou) {
        await Swal.fire({
          title: "Erro",
          text: "Não foi possível reconectar ao servidor! Tente novamente.",
          icon: "error",
          confirmButtonColor: "#102553",
        });
        return;
      }
    }

    // Antes de emitir "chat:send", entrar na sala
    socket.emit("chat:join", { ticket_id: id });

    // Socket emit para enviar a resposta ao backend
    socket.emit("chat:send", { ticket_id: id, body: resposta });
    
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
    setRespostas((prev) => ({ ...prev, [perguntaId]: "" }));
  
    // Emitir evento via WebSocket
    try {
      const socket = getSocket(); // garante que o socket esteja conectado
      console.log("[Socket] Emitindo nova resposta:", perguntaId, novaResposta);
      socket.emit("chat:join", { ticket_id: perguntaId }); // Entra na sala do ticket
      socket.emit("chat:send", { perguntaId, conteudo: novaResposta });
    } catch (err) {
      console.error("[Socket] Erro ao emitir resposta:", err);
    }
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

    // Socket emit para enviar a resposta ao backend
    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const token = user?.token || "";

    const socket = connectSocket(token);

    // Antes de emitir "chat:send", entrar na sala
    socket.emit("chat:join", { ticket_id: perguntaId });

    socket.emit("chat:send", { ticket_id: perguntaId, body: resposta });

    // Adiciona a resposta
    adicionarResposta(perguntaId);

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
                className={`flex-1 min-w-[150px] ml-2 breakSearch bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm`}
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
          <Box display="flex" justifyContent="center" alignItems="center" gap={2} mt={2}>

            <Typography variant="body2">
              {totalItems === 0
                ? "0 resultados"
                : `${page * rowsPerPage + 1}-
                  ${Math.min((page + 1) * rowsPerPage, totalItems)}
                  de ${totalItems}`}
            </Typography>

            <Box display="flex" gap={1} alignItems="center">

              {/* Ir para o início */}
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPage(0)}
                disabled={page === 0}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                «
              </Button>

              {/* Voltar */}
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                disabled={page === 0}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                ‹
              </Button>

              {/* Botões de páginas */}
              {(() => {
                const maxVisible = 3;
                let start = Math.max(0, page - 1);
                let end = Math.min(totalPages, start + maxVisible);

                if (end - start < maxVisible) {
                  start = Math.max(0, end - maxVisible);
                }

                const buttons = [];
                for (let i = start; i < end; i++) {
                  buttons.push(
                    <Button
                      key={i}
                      variant={i === page ? "contained" : "outlined"}
                      size="small"
                      onClick={() => setPage(i)}
                      sx={{
                        minWidth: 32,
                        padding: "4px 8px",
                        backgroundColor: i === page ? "#102753" : "transparent",
                        color: i === page ? "white" : "#102753",
                        borderColor: "#102753",
                        "&:hover": {
                          backgroundColor: i === page ? "#102753" : "#e5e7eb",
                        },
                      }}
                    >
                      {i + 1}
                    </Button>
                  );
                }

                return buttons;
              })()}

              {/* Avançar */}
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
                disabled={page >= totalPages - 1}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                ›
              </Button>

              {/* Ir para o fim */}
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPage(totalPages - 1)}
                disabled={page >= totalPages - 1}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                »
              </Button>
            </Box>
          </Box>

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
                className="flex-1 min-w-[150px] ml-2 breakSearch bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
              />
            </div>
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
            confirmarEnvioResposta={confirmarEnvioResposta}
            adicionarResposta={adicionarResposta}
            buscaAtendimento={buscaAtendimento}
            onFinalizarAtendimento={handleFinalizarPerguntaMessage}
          />

          {/* ===== PAGINAÇÃO DOS ATENDIMENTOS ===== */}
          <Box display="flex" justifyContent="center" alignItems="center" gap={2} mt={2} mb={2}>
            <Typography variant="body2">
              {totalItemsAtendimento === 0
                ? "0 resultados"
                : `${pageAtendimento * rowsPerPageAtendimento + 1}-
                  ${Math.min((pageAtendimento + 1) * rowsPerPageAtendimento, totalItemsAtendimento)}
                  de ${totalItemsAtendimento}`}
            </Typography>

            <Box display="flex" gap={1} alignItems="center">
              <Button
                variant="outlined"
                size="small"
                onClick={() => setPageAtendimento(0)}
                disabled={pageAtendimento === 0}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                «
              </Button>

              <Button
                variant="outlined"
                size="small"
                onClick={() => setPageAtendimento(prev => Math.max(prev - 1, 0))}
                disabled={pageAtendimento === 0}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                ‹
              </Button>

              {(() => {
                const maxVisible = 3;
                let start = Math.max(0, pageAtendimento - 1);
                let end = Math.min(totalPagesAtendimento, start + maxVisible);
                if (end - start < maxVisible) start = Math.max(0, end - maxVisible);

                const buttons = [];
                for (let i = start; i < end; i++) {
                  buttons.push(
                    <Button
                      key={i}
                      variant={i === pageAtendimento ? "contained" : "outlined"}
                      size="small"
                      onClick={() => setPageAtendimento(i)}
                      sx={{
                        minWidth: 32,
                        padding: "4px 8px",
                        backgroundColor: i === pageAtendimento ? "#102753" : "transparent",
                        color: i === pageAtendimento ? "white" : "#102753",
                        borderColor: "#102753",
                        "&:hover": { backgroundColor: i === pageAtendimento ? "#102753" : "#e5e7eb" },
                      }}
                    >
                      {i + 1}
                    </Button>
                  );
                }
                return buttons;
              })()}

              <Button
                variant="outlined"
                size="small"
                onClick={() => setPageAtendimento(prev => Math.min(prev + 1, totalPagesAtendimento - 1))}
                disabled={pageAtendimento >= totalPagesAtendimento - 1}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                ›
              </Button>

              <Button
                variant="outlined"
                size="small"
                onClick={() => setPageAtendimento(totalPagesAtendimento - 1)}
                disabled={pageAtendimento >= totalPagesAtendimento - 1}
                sx={{ minWidth: 32, borderColor: "#102753", color: "#102753" }}
              >
                »
              </Button>
            </Box>
          </Box>
      </Box>
  
      {/* COLUNA DIREITA */}
      <Box className="flex flex-col w-full md:w-1/2 md:pl-2 md:pr-2">
        <Card className={styles.cardDetalhesAluno}>
          <DetalhesAluno aluno={alunoSelecionado} />
        </Card>
      </Box>
    </Box>
  );
}