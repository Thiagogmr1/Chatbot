// src/components/TicketChat.tsx
import { useEffect, useState, useRef } from "react";
import { connectSocket, getSocket } from "../services/socket";
import axios from "axios";

interface ChatMessage {
  id: number;
  body: string;
  direction: "SENT" | "RECEIVED" | "DELIVERED";
  sent_at: string;
  temp?: boolean;
}

interface ChatMessageDTO {
  id: number;
  body: string;
  direction: "SENT" | "RECEIVED";
  sent_at: string;
  userSender: {
    id: number;
    name: string;
    email: string;
    situation: string;
    role: string;
  };
}

export default function TicketChat({
  ticketId,
  token,
}: {
  ticketId: number;
  token: string;
}) {
  console.log("📌 TicketChat montou! Ticket:", ticketId);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Scroll automático
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Carregar histórico de mensagens
  useEffect(() => {
    if (!token) return;

    axios
      .get(`/tickets/${ticketId}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMessages(res.data))
      .catch((err) => console.error("Erro ao buscar histórico:", err));
  }, [ticketId, token]);

  // Conectar socket apenas uma vez (token muda só no login)
  useEffect(() => {
    connectSocket(token);
  }, [token]);

  // Entrar na sala do ticket quando ticketId mudar
  useEffect(() => {
    const socket = getSocket();
    socket.emit("chat:join", { ticket_id: ticketId });
  }, [ticketId]);

  // Registrar listeners do chat
  useEffect(() => {
    const socket = getSocket();

    const handleQueued = (msg: ChatMessage) => {
      setMessages((prev) => [
        ...prev.filter((m) => !m.temp), // remove temporárias
        msg,
      ]);
    };

    // Mensagem RECEBIDA do aluno via chatbot (WhatsApp → painel)
    const handleNew = (msg: ChatMessage) => {
      setMessages((prev) => [...prev, msg]);
    };

    const handleDelivered = ({ id }: { id: number }) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, direction: "DELIVERED" } : m
        )
      );
    };

    const handleError = (err: any) => {
      console.error("Erro no chat:", err);
    };

    const handleClosed = ({ ticket_id, closed_by }: any) => {
      console.log(`Ticket ${ticket_id} fechado por ${closed_by}`);
    };

    socket.on("chat:queued", handleQueued);
    socket.on("chat:new", handleNew);
    socket.on("chat:delivered", handleDelivered);
    socket.on("chat:error", handleError);
    socket.on("chat:closed", handleClosed);

    return () => {
      socket.off("chat:queued", handleQueued);
      socket.off("chat:new", handleNew);
      socket.off("chat:delivered", handleDelivered);
      socket.off("chat:error", handleError);
      socket.off("chat:closed", handleClosed);
    };
  }, []);

  // Enviar mensagem
  const sendMessage = () => {
    if (!newMessage.trim()) return;
    const socket = getSocket();

    // mensagem temporária
    const tempId = Date.now();
    const tempMsg: ChatMessage = {
      id: tempId,
      body: newMessage,
      direction: "SENT",
      sent_at: new Date().toISOString(),
      temp: true,
    };

    setMessages((prev) => [...prev, tempMsg]);

    socket.emit("chat:send", {
      ticket_id: ticketId,
      body: newMessage,
    });

    setNewMessage("");
  };

  return (
    <div style={{ width: "100%", padding: 20 }}>
      <h3>Ticket #{ticketId}</h3>

      <div
        style={{
          border: "1px solid #ccc",
          borderRadius: 8,
          padding: 10,
          height: 300,
          overflowY: "auto",
          marginBottom: 10,
        }}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              textAlign: m.direction === "RECEIVED" ? "left" : "right",
              marginBottom: 8,
            }}
          >
            <div
              style={{
                display: "inline-block",
                padding: "6px 10px",
                borderRadius: 6,
                background:
                  m.direction === "RECEIVED" ? "#eee" : "#cfe8ff",
                opacity: m.temp ? 0.6 : 1,
              }}
            >
              <div>{m.body}</div>
              <small style={{ fontSize: 10 }}>
                {new Date(m.sent_at).toLocaleTimeString()}
                {m.direction === "SENT" && m.temp && " (enviando...)"}
              </small>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <input
          type="text"
          value={newMessage}
          placeholder="Digite uma mensagem..."
          onChange={(e) => setNewMessage(e.target.value)}
          style={{ flex: 1, padding: 8 }}
        />
        <button onClick={sendMessage} style={{ padding: "8px 16px" }}>
          Enviar
        </button>
      </div>
    </div>
  );
}