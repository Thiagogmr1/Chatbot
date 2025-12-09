import type { Pergunta } from "types/legacy";

export const mockAtendimentosFinalizados: Pergunta[] = [
  {
    id: 31,
    type: "Documentação",
    description:
      "Preciso regularizar minha matrícula, mas não sei quais documentos estão faltando.",
    created_at: "2025-01-20T09:15:00.000Z",
    status: "FINISHED",

    student: {
      id: 601,
      name: "Beatriz Costa",
      email: "beatriz.costa@example.com",
      phone: [{ id: 1, user_id: 601, value: "62990011223" }],
      ra: [
        {
          id: 1,
          user_id: 601,
          value: "7654321",
          course: "Engenharia de Computação",
          class: "A",
          semester: "5º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    resposta: [
      {
        remetente: "aluno",
        conteudo:
          "Quais documentos preciso entregar para regularizar minha matrícula?",
      },
      {
        remetente: "coordenador",
        conteudo:
          "Beatriz, você precisa entregar: histórico escolar, comprovante de residência e RG.",
      },
      {
        remetente: "aluno",
        conteudo: "Perfeito, obrigado!",
      },
    ],
  },

  {
    id: 32,
    type: "Atendimento",
    description:
      "Gostaria de tirar dúvidas sobre o meu plano de estudo e as disciplinas optativas. Quais disciplinas optativas posso cursar no próximo semestre?",
    created_at: "2025-01-25T14:40:00.000Z",
    status: "FINISHED",

    student: {
      id: 602,
      name: "Rafael Lima",
      email: "rafael.lima@example.com",
      phone: [{ id: 2, user_id: 602, value: "62997766554" }],
      ra: [
        {
          id: 2,
          user_id: 602,
          value: "8765432",
          course: "Engenharia de Software",
          class: "B",
          semester: "6º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    resposta: [
      {
        remetente: "coordenador",
        conteudo:
          "Rafael, você pode escolher entre Inteligência Artificial, Desenvolvimento Mobile e Computação Gráfica.",
      },
      {
        remetente: "aluno",
        conteudo: "Ótimo, vou analisar e definir a escolha.",
      },
      {
        remetente: "coordenador",
        conteudo: "Perfeito, qualquer dúvida estou à disposição!",
      },
    ],
  },
];