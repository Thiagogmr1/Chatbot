"use client";

import {
  Box,
  Card,
  Modal,
  IconButton,
  Typography,
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";
import PrintIcon from "@mui/icons-material/Print";

import { useState, useEffect, useRef } from "react";
import type { Aluno, Ticket } from "types/legacy";

import AtendimentosFinalizados from "components/AtendimentosFinalizados";
import filtrarAlunos from "../../utils/Filtros/filtroAlunos";
import DetalhesAluno from "components/DetalhesDoAluno";
import styles from "./historico.module.css";
import api from "../../services/api";
import React from "react";
import filtrarTickets from "../../utils/Filtros/filtroTickets";
import Divider from '@mui/material/Divider';
import { logger } from "../../utils/Logger/logger";
import { useReactToPrint } from "react-to-print";
import { atendimentoStore } from "../../stores/AtendimentoStore";
import { observer } from "mobx-react-lite";

export default observer(function Historico() {
  const atendimentosFinalizados = atendimentoStore.finalizados;

  const [alunoSelecionado, setAlunoSelecionado] = useState<Aluno | null>(null);

  // ticket que está aberto no modal
  const [modalAberto, setModalAberto] = useState<Ticket | null>(null);

  // ticket selecionado dentro da aba lateral
  const [ticketAtivo, setTicketAtivo] = useState<Ticket | null>(null);

  const [busca, setBusca] = useState("");

  const [user, setUser] = useState<{ name: string } | null>(null);

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
  });

  const [buscaSidebar, setBuscaSidebar] = useState("");

  // busca nome do usuário (coordenador)
  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const response = await api.get("/me");
        if (response.data.success && response.data.data?.userInfo) {
          setUser({name: response.data.data.userInfo.name});
        }
      } catch (err) {
        logger.error("Erro ao buscar info do usuário:", err);
      }
    };

    fetchUserInfo();
  }, []);

  // Filtra alunos pelo nome ou matrícula
  const atendimentosFiltrados = atendimentosFinalizados
    .filter(a => a.student)
    .filter(a => filtrarAlunos([a.student!], busca).length > 0);

  // ============================
  // Agrupamento de atendimentos por data
  // ============================
  const agruparTickets = (tickets: Ticket[]) => {
    const ordenados = [...tickets].sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    );

    return ordenados.reduce((acc, t) => {
      const d = new Date(t.created_at);

      const chave = d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });

      if (!acc[chave]) acc[chave] = [];
      acc[chave].push(t);

      return acc;
    }, {} as Record<string, Ticket[]>);
  };

  // Sempre que abrir um ticket, define como ativo
  useEffect(() => {
    if (modalAberto) {
      setTicketAtivo(modalAberto);
    }
  }, [modalAberto]);

  // ============================
  // Render Sidebar
  // ============================
  const renderSidebar = () => {
    if (!modalAberto?.student) return null;

    const ticketsAluno = atendimentosFiltrados.filter(
      t => t.student?.id === modalAberto.student?.id
    );

    // Aplica filtro de busca na sidebar
    const ticketsFiltrados: Ticket[] = filtrarTickets(ticketsAluno, buscaSidebar);

    const grupos = agruparTickets(ticketsFiltrados);

    return (
      <Box
        sx={{
          width: { xs: "50%", md: "30%" },
          borderRight: "1px solid #e5e7eb",
          overflowY: "auto",
          padding: "8px",
        }}
      >
        <input
          type="search"
          placeholder="Buscar por tópico"
          value={buscaSidebar}
          onChange={(e) => setBuscaSidebar(e.target.value)}
          style={{
            width: "100%",
            padding: "8px",
            marginBottom: "8px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        />
        {Object.entries(grupos).map(([data, lista]) => (
          <Box key={data} sx={{ mb: 2 }}>

            {/* Data do grupo */}
            <Typography
              sx={{
                fontWeight: "bold",
                fontSize: "0.85rem",
                color: "#555",
                mb: 1,
              }}
            >
              {data}
            </Typography>

            {/* Tickets */}
            {lista.map(t => (
              <Box
                key={t.id}
                onClick={() => setTicketAtivo(t)}
                sx={{
                  padding: "8px",
                  marginBottom: "6px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  backgroundColor: ticketAtivo?.id === t.id ? "#e5e7eb" : "#fff",
                  ...(ticketAtivo?.id !== t.id && {
                    "&:hover": {
                      backgroundColor: "#f4f4f4",
                    },
                  }),
                }}
              >
                {new Date(t.created_at).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}

                <Typography
                  sx={{
                    fontSize: "0.9rem",
                    color: "#4b5563",
                    mt: 0.3,
                  }}
                >
                  {t.type}
                </Typography>
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    );
};

  // ============================
  // Render Chat (conteúdo + impressão)
  // ============================
  
  const renderChat = () => {
    if (!ticketAtivo) return null;

    const dataFormatada = new Date(ticketAtivo.created_at).toLocaleDateString(
      "pt-BR",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );

    // função para formatar dia
    const formatarDia = (timestamp?: string) => {
      if (!timestamp) return "";
      return new Date(timestamp).toLocaleDateString("pt-BR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    };

    return (
      <Box
        ref={printRef}
        sx={{
          width: { xs: "100%", md: "70%" },
          padding: 2,
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
    <Typography sx={{ fontWeight: "bold", fontSize: "1.1rem", textAlign: "center" }}>
      {ticketAtivo.type}
    </Typography>

    {/* Marcador ANTES da primeira mensagem */}
    <Box
      sx={{
        textAlign: "center",
        margin: "0 0 12px 0",
        color: "#6b7280",
        fontSize: "0.85rem",
        fontWeight: "bold",
      }}
    >
      <Divider>{dataFormatada}</Divider>
    </Box>

        {/* Pergunta inicial */}
        <Box
          sx={{
            alignSelf: "flex-start",
            backgroundColor: "#e5e7eb",
            padding: "12px",
            borderRadius: "12px",
            maxWidth: "70%",
          }}
        >
          <strong>{ticketAtivo.student?.name}:</strong>
          <br />
          {ticketAtivo.description}
          <br />
            <span
              style={{
                fontSize: "0.75rem",
                opacity: 0.7,
                display: "block",
                marginTop: "4px",
                textAlign: "right",
              }}
            >
              {ticketAtivo.created_at
                ? new Date(ticketAtivo.created_at).toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : ""}
            </span>
        </Box>
  
        {/* Respostas */}
        {((ticketAtivo.respostas ?? (ticketAtivo as any).respostas) ?? []).map((r, idx) => {
          const hora = r.timestamp
            ? new Date(r.timestamp).toLocaleTimeString("pt-BR", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "";

          // datas para verificar troca de dia
          const arrayMensagens = (ticketAtivo.respostas ?? (ticketAtivo as any).respostas) ?? [];
          const anterior = arrayMensagens[idx - 1];
          const diaInicial = formatarDia(ticketAtivo.created_at);
          const diaAtual = formatarDia(r.timestamp);
          const diaAnterior = anterior ? formatarDia(anterior.timestamp) : null;

          const mudouDia = diaAtual !== diaAnterior;
  
          return (
            <React.Fragment key={idx}>
            {/* MARCADOR DE DIA */}
            {mudouDia && diaAtual !== diaInicial && (
              <Box
                sx={{
                  textAlign: "center",
                  margin: "16px 0 8px 0",
                  color: "#6b7280",
                  fontSize: "0.85rem",
                  fontWeight: "bold",
                }}
              >
                <Divider>{diaAtual}</Divider>
              </Box>
            )}

            {/* BOLHA DA MENSAGEM */}
            <Box
              sx={{
                alignSelf:
                  r.remetente === "coordenador" ? "flex-end" : "flex-start",
                backgroundColor:
                  r.remetente === "coordenador" ? "#3b82f6" : "#e5e7eb",
                color: r.remetente === "coordenador" ? "#fff" : "#000",
                borderRadius: "12px",   
                padding: "12px",
                maxWidth: "70%",
                breakInside: "avoid",
                pageBreakInside: "avoid",
              }}
            >
              <strong>
                {r.remetente === "coordenador" ? user?.name : ticketAtivo.student?.name}
                :
              </strong>

              <br />
              {r.conteudo}
              <br />
              <span
                style={{
                  fontSize: "0.75rem",
                  opacity: 0.7,
                  display: "block",
                  marginTop: "4px",
                  textAlign: "right",
                }}
              >
                {hora}
              </span>
            </Box>
          </React.Fragment>
        );
      })}
    </Box>
    );
  };
  

  // ============================
  // Render Modal
  // ============================
  const renderModal = () => {
    if (!modalAberto) return null;

    return (
      <Modal open={!!modalAberto} onClose={() => setModalAberto(null)}>
        <Box
          sx={{
            width: { xs: "95%", md: "70%" },
            height: "80vh",
            backgroundColor: "#fff",
            margin: "auto",
            marginTop: "5vh",
            borderRadius: "16px",
            display: "flex",
            flexDirection: "column",
            boxShadow: 6,
          }}
        >
          {/* Cabeçalho */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 16px",
              borderBottom: "1px solid #e5e7eb",
            }}
          >
            <Typography sx={{ fontWeight: "bold"}}>
              {modalAberto.student?.name} 
              
              <span style={{ color: "#1a2852", fontWeight: 600 }}>
                {" • RA: "}
                {modalAberto.student?.ra?.[0]?.value ?? "N/A"}
              </span>
            </Typography>

            <Box sx={{ display: "flex", gap: 1 }}>
              <IconButton onClick={handlePrint}>
                <PrintIcon />
              </IconButton>

              <IconButton onClick={() => setModalAberto(null)}>
                <CloseIcon />
              </IconButton>
            </Box>
          </Box>

          {/* Corpo (sidebar + conteúdo) */}
          <Box sx={{ display: "flex", flex: 1, minHeight: 0 }}>
            {renderSidebar()}
            {renderChat()}
          </Box>
        </Box>
      </Modal>
    );
  };

  // ============================
  // Render Página
  // ============================
  return (
    <Box className="flex flex-col md:flex-row pt-[59px] gap-4">

      {/* COLUNA ESQUERDA */}
      <Box className="flex flex-col w-full md:w-1/2">

        <Card className={styles.cardBemVindoHistorico}>
          <p className="text-lg font-extrabold mb-[1%]">Bem-vindo(a) ao Histórico!</p>
          <p className="text-sm text-[#4B5563]">
            Aqui você encontra o registro de todos os atendimentos finalizados.
          </p>
        </Card>

        <Card className={styles.cardPerguntasFinalizadas}>
          <div className={`flex flex-col md:flex-row md:flex-wrap gap-2 w-full`}> 
            <div className={`flex items-center gap-2 titleGroup`}> 
              <p className="text-lg font-extrabold mb-1 mt-1 whitespace-nowrap"> 
                Atendimentos Finalizados 
              </p>
              <div className="flex items-center justify-center bg-primary text-white h-7 rounded-md px-2 min-w-[28px]">
                {atendimentosFiltrados.length}
              </div> 
            </div> 
          
            <input 
              type="search" 
              placeholder="Buscar por nome ou matrícula" 
              value={busca} onChange={(e) => setBusca(e.target.value)} 
              className={`flex-1 w-full md:min-w-[150px] md:ml-2 breakSearch bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm`} 
            /> 
          </div> 
        </Card>

        <AtendimentosFinalizados
          atendimentosFinalizados={atendimentosFiltrados}
          alunoSelecionado={alunoSelecionado}
          onSelectAluno={setAlunoSelecionado}
          setOpenModal={setModalAberto}
        />
      </Box>

      {/* COLUNA DIREITA */}
      <Box className="flex flex-col w-full md:w-1/2 md:pl-2 md:pr-2">
        <Card className={styles.cardDetalhesAluno}>
          <DetalhesAluno aluno={alunoSelecionado} />
        </Card>
      </Box>

      {/* MODAL FINAL */}
      {renderModal()}
    </Box>
  );
});