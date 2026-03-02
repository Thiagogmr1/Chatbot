// src/services/socket.ts
import { io, Socket } from "socket.io-client";
import { socketStore } from "../stores/SocketStore";
import { logger } from "../utils/Logger/logger";

let socket: Socket | null = null;

export const connectSocket = (token: string) => {
  if (!socket || !socket.connected) {
    
    if (socket?.connected) return socket;

    const backendUrl = import.meta.env.VITE_BACKEND_URL;

    logger.log("[Socket] Tentando conectar...");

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
      logger.log("[Socket] Conectado:", socket!.id);
      socketStore.setReady(true);
    });

    socket.on("connect_error", (err) => {
      logger.error("[Socket] Erro de conexão:", err.message, err);
      socketStore.setReady(false);
    });

    socket.on("disconnect", (reason) => {
      logger.warn("[Socket] Desconectado. Motivo:", reason);
      socketStore.setReady(false);
    });

    socket.onAny((eventName, ...args) => {
      logger.log(`[Socket] Evento recebido: ${eventName}`, args);
    });
  }

  return socket;
};

export const getSocket = () => {
  if (!socket || !socketStore.isReady) throw new Error("Socket não iniciado");
  return socket;
};