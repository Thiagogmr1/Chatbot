import { makeAutoObservable, runInAction } from "mobx";
import type { Ticket, Resposta } from "types/legacy";
import { logger } from "../utils/Logger/logger";
import api from "../services/api";

class AtendimentoStore {
  // Criação dos estados globais para os tickets, separados por status
  pendentes: Ticket[] = [];
  emAtendimento: Ticket[] = [];
  finalizados: Ticket[] = [];

  // O makeAutoObservable é usado para tornar os estados observáveis e as ações mutáveis, permitindo que os componentes que consomem esse store sejam reativos às mudanças de estado.
  constructor() {
    makeAutoObservable(this);
  }

  // ACTION: Merge api tickets safely
  sincronizarPendentes(apiTickets: Ticket[]) {
    const map = new Map(this.pendentes.map(t => [t.id, t]));
    
    apiTickets.forEach(apiTicket => {
      if (!map.has(apiTicket.id)) {
        // Ensure array property is initialized
        this.pendentes.push({ ...apiTicket, respostas: apiTicket.respostas || [] });
      } else {
        const existing = map.get(apiTicket.id)!;
        // SAVE LOCAL MESSAGES TO PREVENT OVERWRITES
        const savedRespostas = existing.respostas || [];
        Object.assign(existing, apiTicket);
        // RESTORE LOCAL MESSAGES
        existing.respostas = savedRespostas;
      }
    });

    // Create a Set of API ticket IDs for instant O(1) lookups
    const apiTicketIds = new Set(apiTickets.map(t => t.id));

    // Remove obsolete tickets safely via MobX filter/splice
    for (let i = this.pendentes.length - 1; i >= 0; i--) {
      if (!apiTicketIds.has(this.pendentes[i].id)) {
        this.pendentes.splice(i, 1);
      }
    }
  }

  sincronizarEmAtendimento(apiTickets: Ticket[]) {
    const map = new Map(this.emAtendimento.map(t => [t.id, t]));

    apiTickets.forEach(apiTicket => {
      if (!map.has(apiTicket.id)) {
        // Ensure array property is initialized
        this.emAtendimento.push({ ...apiTicket, respostas: apiTicket.respostas || [] });
      } else {
        const existing = map.get(apiTicket.id)!;
        // SAVE LOCAL MESSAGES TO PREVENT OVERWRITES
        const savedRespostas = existing.respostas || [];
        Object.assign(existing, apiTicket);
        // RESTORE LOCAL MESSAGES
        existing.respostas = savedRespostas;
      }
    });

    // Create a Set of API ticket IDs for instant O(1) lookups
    const apiTicketIds = new Set(apiTickets.map(t => t.id));

    // Remove obsolete tickets safely via MobX filter/splice
    for (let i = this.emAtendimento.length - 1; i >= 0; i--) {
      if (!apiTicketIds.has(this.emAtendimento[i].id)) {
        this.emAtendimento.splice(i, 1);
      }
    }
  }

  // =============================
  // SETS INICIAIS
  // =============================

  setPendentes(tickets: Ticket[]) {
    this.pendentes = tickets;
  }

  setEmAtendimento(tickets: Ticket[]) {
    this.emAtendimento = tickets;
  }

  setFinalizados(tickets: Ticket[]) {
    this.finalizados = tickets;
  }

  // =============================
  // MOVER STATUS
  // =============================

  moverParaEmAtendimento(id: number) {
    const ticket = this.pendentes.find(t => t.id === id);
    if (!ticket) return;

    this.pendentes = this.pendentes.filter(t => t.id !== id);

    this.emAtendimento.push({
      ...ticket,
      status: "ONGOING",
      respostas: []
    });
  }

  async finalizarAtendimento(id: number) {
    const ticket = this.emAtendimento.find(t => t.id === id);
    if (!ticket) return;

    this.emAtendimento = this.emAtendimento.filter(t => t.id !== id);

    try {
      const response = await api.get(`/tickets/${id}/messages`);

      // Mapeia as mensagens do formato da API para o formato esperado pelo frontend
      const mensagens: Resposta[] = response.data.map((msg: any) => ({
        remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
        conteudo: msg.body,
        timestamp: msg.sent_at,
      }));

      runInAction(() => {
        this.finalizados.push({
          ...ticket,
          status: "FINISHED",
          respostas: mensagens
        });
      });

    } catch (error) {
      logger.error("Erro ao finalizar atendimento:", error);
    }
  }

  // =============================
  // SOCKET - ADICIONAR MENSAGEM E HISTÓRICO
  // =============================

  setHistorico(ticketId: number, mensagens: Resposta[]) {
    const ticket = this.emAtendimento.find(t => t.id === ticketId);

    if (!ticket) {
      logger.warn(`Ticket with ID ${ticketId} not found.`);
      return;
    }

    // Ordena as mensagens por timestamp para garantir a ordem correta
    const ordenadas = [...mensagens].sort(
      (a, b) =>
        new Date(a.timestamp || 0).getTime() -
        new Date(b.timestamp || 0).getTime()
    );

    ticket.respostas = ordenadas;
  }

  adicionarMensagem(ticketId: number, mensagem: Resposta) {
    const ticket = this.emAtendimento.find(t => t.id === ticketId);

    if (!ticket) {
      logger.warn(`Ticket with ID ${ticketId} not found.`);
      return;
    }

    if (!ticket.respostas) {
      ticket.respostas = [];
    }

    const existe = ticket.respostas.some(
      m =>
        m.timestamp === mensagem.timestamp &&
        m.conteudo === mensagem.conteudo
    );

    if (!existe) {
      ticket.respostas.push(mensagem);
    }
  }
}

export const atendimentoStore = new AtendimentoStore();