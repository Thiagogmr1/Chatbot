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
  
 export interface Pergunta {
   id: number;
   student?: Aluno;
   type: string;
   created_at: string;
   description: string;
   resposta?: Resposta[];
   status: "PENDING" | "ONGOING" | "FINISHED";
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

export interface TicketFront {
  id: number;
  created_at: string;
  status: TicketStatus;
  type: string;
  description: string;
  student?: Aluno;
  respostas?: Resposta[];
}

export function mapPerguntaToTicketFront(p: Pergunta): TicketFront {
  return {
    id: p.id,
    created_at: p.created_at,
    status: p.status,
    type: p.type,
    description: p.description,
    student: p.student,
    respostas: p.resposta ?? [],
  };
}
