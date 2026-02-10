import { makeAutoObservable } from "mobx";
import type { TicketFront, Resposta } from "types/legacy";

class AtendimentoStore {
  emAtendimento: TicketFront[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  setTickets(tickets: TicketFront[]) {
    this.emAtendimento = tickets;
  }

  adicionarMensagem(ticketId: number, mensagem: Resposta) {
    const ticket = this.emAtendimento.find(t => t.id === ticketId);
    if (!ticket) return;

    if (!ticket.respostas) {
      ticket.respostas = [];
    }

    const existe = ticket.respostas.some(
      m => m.timestamp === mensagem.timestamp && m.conteudo === mensagem.conteudo
    );
    if (existe) return;

    ticket.respostas.push(mensagem);
  }

  setHistorico(ticketId: number, mensagens: Resposta[]) {
    const ticket = this.emAtendimento.find(t => t.id === ticketId);
    if (!ticket) return;

    ticket.respostas = mensagens.sort(
      (a, b) =>
        new Date(a.timestamp || 0).getTime() -
        new Date(b.timestamp || 0).getTime()
    );
  }
}

export const atendimentoStore = new AtendimentoStore();