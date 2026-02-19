import { makeAutoObservable } from "mobx";
import type { TicketFront, Resposta } from "types/legacy";

class AtendimentoStore {
  emAtendimento: TicketFront[] = [];

  constructor() {
    makeAutoObservable(this);
  }

  setTickets(tickets: TicketFront[]) {
    this.emAtendimento = tickets;
    console.log("SET TICKETS CALLED");
  }

  adicionarMensagem(ticketId: number, mensagem: Resposta) {
    const ticket = this.emAtendimento.find(t => t.id === ticketId);
    if (!ticket) {
      console.warn(`Ticket with ID ${ticketId} not found.`);
      return;
    }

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

    if (!ticket){
      console.warn(`Ticket with ID ${ticketId} not found.`);
      return;
    }

    const ordenadas = [...mensagens].sort(
      (a, b) =>
        new Date(a.timestamp || 0).getTime() -
        new Date(b.timestamp || 0).getTime()
    );
    console.log("HISTORICO SETADO", ticketId, ordenadas.length);
  
    this.emAtendimento = this.emAtendimento.map(ticket =>
      ticket.id === ticketId
        ? { ...ticket, respostas: ordenadas }
        : ticket
    );
    console.log("STATE AFTER HISTORICO", this.emAtendimento);
  }  
}

export const atendimentoStore = new AtendimentoStore();