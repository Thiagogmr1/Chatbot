import { registerChatHandlers } from "./chat.handlers";
import { atendimentoStore } from "../../stores/AtendimentoStore";
import type { Resposta } from "types/legacy";

let started = false;

export function bootstrapChat() {
  if (started) return;
  started = true;

  registerChatHandlers({
    onMessage: (msg) => {
      const resposta: Resposta = {
        remetente: msg.direction === "RECEIVED" ? "aluno" : "coordenador",
        conteudo: msg.body,
        timestamp: msg.sent_at,
        userSender: msg.userSender,
      };
      atendimentoStore.adicionarMensagem(msg.ticket_id, resposta);
    },

    onHistory: ({ ticket_id, messages }) => {
      const historico: Resposta[] = messages.map((m: any) => ({
        remetente: m.direction === "RECEIVED" ? "aluno" : "coordenador",
        conteudo: m.body,
        timestamp: m.sent_at,
        userSender: m.userSender,
      }));

      atendimentoStore.setHistorico(ticket_id, historico);
    },
    onDelivered: () => {},
    onClosed: () => {},
    onError: () => {},
  });
}