// src/services/socket.ts
import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const connectSocket = (token: string) => {
  if (!socket || !socket.connected) {
    console.log("[Socket] Tentando conectar...");

    socket = io("http://localhost:3001", {
      auth: { token },
      extraHeaders: {
        Authorization: `Bearer ${token}`,
      },
      transports: ["websocket"], // evita polling → evita erros de headers
      
      // Configurações de reconexão automática
      reconnection: true,         // habilita reconexão
      reconnectionAttempts: 5,    // tentativas antes de falhar
      reconnectionDelay: 1000,    // delay inicial entre tentativas
      reconnectionDelayMax: 5000, // delay máximo
      randomizationFactor: 0.5,   // variação do delay
    });

    socket.on("connect", () => {
      console.log("[Socket] Conectado:", socket!.id);
    });

    socket.on("connect_error", (err) => {
      console.error("[Socket] Erro de conexão:", err.message, err);
    });

    socket.on("disconnect", (reason) => {
      console.warn("[Socket] Desconectado. Motivo:", reason);
    });

    socket.onAny((eventName, ...args) => {
      console.log(`[Socket] Evento recebido: ${eventName}`, args);
    });
  }

  return socket;
};

export const getSocket = () => {
  if (!socket) throw new Error("Socket não iniciado");
  return socket;
};
