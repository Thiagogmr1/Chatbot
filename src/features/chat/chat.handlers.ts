// chat.handlers.ts
// Arquivo responsável por gerenciar os handlers (callbacks) dos eventos do chat.

import { chatSocket } from "./chat.socket";
import type { HistoryPayload } from "types/legacy";

export const registerChatHandlers = ({
    onMessage,
    onDelivered,
    onClosed,
    onError,
    onHistory,
  }: {
    onMessage: (msg: any) => void;
    onDelivered: (payload: any) => void;
    onClosed: (payload: any) => void;
    onError: (err: any) => void;
    onHistory?: (payload: HistoryPayload) => void;
  }) => {
    chatSocket.onNew(onMessage);
    chatSocket.onQueued(onMessage);
    chatSocket.onDelivered(onDelivered);
    chatSocket.onClosed(onClosed);
    chatSocket.onError(onError);

    const historyHandler = (payload: HistoryPayload) => {
      if (onHistory) onHistory(payload);
    };
  
    chatSocket.onHistory(historyHandler);
  
    return () => {
      chatSocket.off("chat:new", onMessage);
      chatSocket.off("chat:queued", onMessage);
      chatSocket.off("chat:delivered", onDelivered);
      chatSocket.off("chat:closed", onClosed);
      chatSocket.off("chat:error", onError);
      chatSocket.off("chat:history:result", historyHandler);
    };
};