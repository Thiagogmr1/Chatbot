// src/services/socket.ts
import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;
let isReady = false;

export const connectSocket = (token: string) => {
  if (!socket || !socket.connected) {
    
    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    console.log("[Socket] Tentando conectar...");

    socket = io(`${backendUrl}`, {
      auth: { token },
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
      isReady = true;
    });

    socket.on("connect_error", (err) => {
      console.error("[Socket] Erro de conexão:", err.message, err);
      isReady = false;
    });

    socket.on("disconnect", (reason) => {
      console.warn("[Socket] Desconectado. Motivo:", reason);
      isReady = false;
    });

    socket.onAny((eventName, ...args) => {
      console.log(`[Socket] Evento recebido: ${eventName}`, args);
    });
  }

  return socket;
};

export const getSocket = () => {
  if (!socket || !isReady) throw new Error("Socket não iniciado");
  return socket;
};
