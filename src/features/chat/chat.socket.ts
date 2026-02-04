// chat.socket.ts
// Arquivo responsável por gerenciar a conexão (contrato) do socket para o chat (eventos emit/on/off). "Só fala com o socket".

import { getSocket } from "../../services/socket";

export const chatSocket = {

    // ==============================
    // EMITERS PARA EVENTOS DO CHAT
    // ==============================

    // Emite evento para entrar no chat de um ticket
    join(ticketId: number) {
        try{
            getSocket().emit("chat:join", { ticket_id: ticketId });
        } catch(err) {
            console.warn("[chatSocket] join: socket não iniciado");
        }
    },
  
    // Envia mensagem no chat de um ticket
    send(ticketId: number, body: string) {
        try{
            getSocket().emit("chat:send", { ticket_id: ticketId, body });
        } catch(err) {
            console.warn("[chatSocket] send: socket não iniciado");
        }
    },
  
    // Emite evento para fechar o chat de um ticket
    close(ticketId: number) {
        try{
            getSocket().emit("chat:close", { ticket_id: ticketId });
        } catch(err) {
            console.warn("[chatSocket] close: socket não iniciado");
        }
    },
  
    // ==============================
    // LISTENERS PARA EVENTOS DO CHAT
    // ==============================

    // Quando uma mensagem é enfileirada
    onQueued(cb: (msg: any) => void) {
        try {
            getSocket().on("chat:queued", (msg) => {
              if (!msg) return;
              cb(msg);
            });
        } catch {
            console.warn("[chatSocket] onQueued: socket não iniciado");
        }
    },
  
    // Quando uma mensagem é entregue
    onDelivered(cb: (payload: any) => void) {
        try {
            getSocket().on("chat:delivered", (payload) => {
              if (!payload || payload.id == null) return;
              cb(payload);
            });
        } catch {
            console.warn("[chatSocket] onDelivered: socket não iniciado");
        }
    },
  
    // Quando o chat é fechado
    onClosed(cb: (payload: any) => void) {
        try {
            getSocket().on("chat:closed", (payload) => {
              if (!payload || payload.ticket_id == null) return;
              cb(payload);
            });
        } catch {
            console.warn("[chatSocket] onClosed: socket não iniciado");
        }
    },
  
    // Quando ocorre um erro no chat
    onError(cb: (err: any) => void) {
        try {
            getSocket().on("chat:error", (err) => {
              if (!err) return;
              cb(err);
            });
        } catch {
            console.warn("[chatSocket] onError: socket não iniciado");
        }
    },
  
    // Remove listener de evento do chat
    off(event: string, cb: (...args: any[]) => void) {
        try {
            getSocket().off(event, cb);
        } catch {
            console.warn(`[chatSocket] off: socket não iniciado para evento ${event}`);
        }
    },
  };