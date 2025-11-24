// types/chat.ts
import type { Pergunta } from "./legacy";

export type Mensagem = {
  conteudo: string;
  tipo: "enviada" | "recebida";
};

export type PerguntaComMensagens = Omit<Pergunta, "resposta"> & {
  resposta?: Mensagem[];
};
