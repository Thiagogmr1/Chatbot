// tipos legados (usados apenas no frontend)
import type { TicketStatus } from "./domain";

export interface Aluno {
   id: number;
   name: string;
   email: string;
   situation: string;
   role: string;
   ra: {
     id: number;
     value: string;
     user_id: number;
     course: string;
     class: string | null;
     semester: string | null;
   }[];
   phone: {
      id: number;
      value: string;
      user_id: number;
   }[];
 }

 export interface Ticket {
    id: number;
    student?: Aluno;
    type: string;
    created_at: string;
    description: string;
    status: TicketStatus;
    respostas?: Resposta[];
  }
  
  export interface Resposta {
    remetente: "aluno" | "coordenador";
    conteudo: string;
    timestamp?: string;
    userSender?: {
      id: number;
      name: string;
      email: string;
      situation: string;
      role: string;
    };
  }

 export interface HistoryPayload {
  ticket_id: number;
  messages: {
    direction: "RECEIVED" | "SENT";
    body: string;
    sent_at: string;
    userSender?: {
      id: number;
      name: string;
    } | null;
  }[];
}