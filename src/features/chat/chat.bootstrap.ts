import { registerChatHandlers } from "./chat.handlers";

let started = false;

export function bootstrapChat() {
  if (started) return;
  started = true;

  registerChatHandlers({
    onMessage: () => {},
    onHistory: () => {},
    onDelivered: () => {},
    onClosed: () => {},
    onError: () => {},
  });
}