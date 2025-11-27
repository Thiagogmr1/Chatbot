import { useEffect, useState } from "react";
import { connectSocket, getSocket } from "../services/socket";

interface ChatMessage {
  id: number;
  body: string;
  direction: "SENT" | "RECEIVED" | "DELIVERED";
  sent_at: string;
}

export default function TicketChat({ ticketId, token }: { ticketId: number; token: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    const socket = connectSocket(token);

    socket.on("connect", () => {
      console.log("Conectado ao socket!", socket.id);

      // Entrar na sala do ticket
      socket.emit("chat:join", { ticket_id: ticketId });
    });

    socket.on("chat:queued", (msg: ChatMessage) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on("chat:delivered", ({ id }: { id: number }) => {
      setMessages(prev =>
        prev.map(m => (m.id === id ? { ...m, direction: "DELIVERED" } : m))
      );
    });

    socket.on("chat:error", (err: any) => {
      console.error("Erro no chat:", err);
    });

    socket.on("chat:closed", ({ ticket_id, closed_by }) => {
      console.log(`Ticket ${ticket_id} fechado por ${closed_by}`);
    });

    return () => {
      socket.disconnect();
    };
  }, [ticketId, token]);

  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const socket = getSocket();
    socket.emit("chat:send", { ticket_id: ticketId, body: newMessage });
    setNewMessage("");
  };

  return (
    <div>
      <div className="messages">
        {messages.map(m => (
          <div key={m.id} style={{ textAlign: m.direction === "SENT" ? "right" : "left" }}>
            {m.body}
          </div>
        ))}
      </div>
      <input
        type="text"
        value={newMessage}
        onChange={e => setNewMessage(e.target.value)}
      />
      <button onClick={sendMessage}>Enviar</button>
    </div>
  );
}
