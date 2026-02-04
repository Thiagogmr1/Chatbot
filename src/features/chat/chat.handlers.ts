// chat.handlers.ts
// Arquivo responsável por gerenciar os handlers (callbacks) dos eventos do chat.

import { chatSocket } from "./chat.socket";

export const registerChatHandlers = ({
    onQueued,
    onDelivered,
    onClosed,
    onError,
  }: {
    onQueued: (msg: any) => void;
    onDelivered: (payload: any) => void;
    onClosed: (payload: any) => void;
    onError: (err: any) => void;
  }) => {
    chatSocket.onQueued(onQueued);
    chatSocket.onDelivered(onDelivered);
    chatSocket.onClosed(onClosed);
    chatSocket.onError(onError);
  
    return () => {
      chatSocket.off("chat:queued", onQueued);
      chatSocket.off("chat:delivered", onDelivered);
      chatSocket.off("chat:closed", onClosed);
      chatSocket.off("chat:error", onError);
    };
  };
  