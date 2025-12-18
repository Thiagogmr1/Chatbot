import type { Pergunta } from "types/legacy";

export const mockEmAtendimento: Pergunta[] = [
  {
    id: 21,
    type: "Documentação",
    description:
      "Estou com dificuldade para enviar meus documentos, o sistema não está aceitando o PDF.",
    created_at: "2025-02-10T10:20:00.000Z",
    status: "ONGOING",

    student: {
      id: 501,
      name: "Lucas Henrique Silva",
      email: "lucas.silva@example.com",
      phone: [{ id: 1, user_id: 501, value: "62991234567" }],
      ra: [
        {
          id: 1,
          user_id: 501,
          value: "2324983",
          course: "Ciência da Computação",
          class: "B",
          semester: "3º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    resposta: [
      {
        remetente: "aluno",
        conteudo: "Não estou conseguindo enviar meu documento no portal.",
        timestamp: "2025-02-10T10:21:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo:
          "Olá Lucas! Pode me enviar uma captura de tela mostrando o erro?",
        timestamp: "2025-02-10T10:25:00.000Z",
      },
    ],
  },

  {
    id: 22,
    type: "Atendimento",
    description:
      "Gostaria de alterar meu horário de atendimento, posso remarcar para amanhã?",
    created_at: "2025-02-14T15:30:00.000Z",
    status: "ONGOING",

    student: {
      id: 502,
      name: "Mariana Torres",
      email: "mariana.torres@example.com",
      phone: [{ id: 2, user_id: 502, value: "62999887766" }],
      ra: [
        {
          id: 2,
          user_id: 502,
          value: "1293847",
          course: "Engenharia de Software",
          class: "C",
          semester: "2º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    resposta: [
      {
        remetente: "aluno",
        conteudo: "Posso remarcar meu atendimento para amanhã?",
        timestamp: "2025-02-14T15:32:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Claro, vou verificar os horários disponíveis.",
        timestamp: "2025-02-14T15:35:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Te retorno em alguns minutos!",
        timestamp: "2025-02-14T15:36:00.000Z",
      },
    ],
  },
];