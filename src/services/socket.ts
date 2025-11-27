import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const connectSocket = (token: string) => {
  if (!socket) {
    socket = io("http://localhost:3001", {
      auth: {
        token, // JWT enviado via handshake.auth.token
      },
      extraHeaders: {
        Authorization: `Bearer ${token}`, // JWT via header
      },
      transports: ["websocket"], // força websocket
    });
  }
  return socket;
};

export const getSocket = () => {
  if (!socket) throw new Error("Socket não conectado");
  return socket;
};
