import type { Ticket } from "types/legacy";

export const mockAtendimentosFinalizados: Ticket[] = [
  {
    id: 31,
    type: "Documentação",
    description:
      "Preciso regularizar minha matrícula, mas não sei quais documentos estão faltando.",
    created_at: "2025-01-20T09:15:00.000Z",
    status: "FINISHED",

    student: {
      id: 601,
      name: "Beatriz Rodrigues Costa da Silva",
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

    respostas: [
      {
        remetente: "aluno",
        conteudo:
          "Quais documentos preciso entregar para regularizar minha matrícula?",
        timestamp: "2025-01-20T09:16:10.000Z",
      },
      {
        remetente: "coordenador",
        conteudo:
          "Beatriz, você precisa entregar: histórico escolar, comprovante de residência e RG.",
        timestamp: "2025-01-20T09:18:45.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Perfeito, obrigado!",
        timestamp: "2025-01-20T09:19:12.000Z",
      },
    ],
  },

  {
    id: 32,
    type: "Atendimento",
    description:
      "Gostaria de tirar dúvidas sobre o meu plano de estudo...",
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

    respostas: [
      {
        remetente: "coordenador",
        conteudo:
          "Rafael, você pode escolher entre Inteligência Artificial, Desenvolvimento Mobile e Computação Gráfica.",
        timestamp: "2025-01-25T14:41:05.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Ótimo, vou analisar e definir a escolha.",
        timestamp: "2025-01-25T14:42:22.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Perfeito, qualquer dúvida estou à disposição!",
        timestamp: "2025-01-25T14:43:47.000Z",
      },
    ],
  },

  {
    id: 33,
    type: "Ajuda Financeira",
    description:
      "Estou enfrentando dificuldades para pagar minha mensalidade...",
    created_at: "2025-01-22T17:30:10.000Z",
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

    respostas: [
      {
        remetente: "coordenador",
        conteudo:
          "Para ajuda financeira, você pode solicitar um parcelamento ou verificar bolsas.",
        timestamp: "2025-01-22T17:31:05.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Quais são os critérios para solicitar uma bolsa?",
        timestamp: "2025-01-22T17:32:18.000Z",
      },
      {
        remetente: "coordenador",
        conteudo:
          "Os critérios incluem desempenho acadêmico e situação socioeconômica.",
        timestamp: "2025-01-22T17:34:02.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Obrigado pelas informações!",
        timestamp: "2025-01-22T17:35:11.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "De nada, estou à disposição.",
        timestamp: "2025-01-22T17:36:40.000Z",
      },
    ],
  },

  {
    id: 999,
    type: "Suporte Extremo",
    description:
      "Este atendimento é um teste de layout com uma quantidade absurda de mensagens...",
    created_at: "2024-12-01T10:00:00.000Z",
    status: "FINISHED",

    student: {
      id: 777,
      name: "Teste Longo",
      email: "teste.longo@example.com",
      phone: [{ id: 1, user_id: 777, value: "62999999999" }],
      ra: [
        {
          id: 1,
          user_id: 777,
          value: "1234567",
          course: "Engenharia Teste",
          class: "X",
          semester: "9º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: Array.from({ length: 160 }).map((_, i) => {
      const aluno = i % 2 === 0;

      const timestamp = new Date(
        new Date("2024-12-01T10:00:00.000Z").getTime() + i * 60000
      ).toISOString();

      return {
        remetente: aluno ? "aluno" : "coordenador",
        conteudo: aluno
          ? `Mensagem do aluno número ${i + 1}: texto de teste.`
          : `Resposta do coordenador número ${i + 1}: texto de teste detalhado.`,
        timestamp,
      };
    }),
  },
  {
    id: 401,
    type: "Documentação",
    description: "Preciso saber se meu comprovante de residência foi aprovado.",
    created_at: "2025-02-01T09:10:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Meu comprovante foi aprovado?",
        timestamp: "2025-02-01T09:10:30.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Sim, Lucas. Está aprovado!",
        timestamp: "2025-02-01T09:12:10.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Ótimo, obrigado!",
        timestamp: "2025-02-01T09:12:45.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "De nada, qualquer coisa estou à disposição.",
        timestamp: "2025-02-01T09:13:20.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Até mais!",
        timestamp: "2025-02-02T09:14:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Até mais, Lucas!",
        timestamp: "2025-02-02T09:14:30.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Tenha um bom dia!",
        timestamp: "2025-02-02T09:15:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Igualmente, Lucas!",
        timestamp: "2025-02-02T09:15:30.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Obrigado novamente!",
        timestamp: "2025-02-02T09:16:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Por nada, Lucas. Fique à vontade para perguntar sempre que precisar.",
        timestamp: "2025-02-03T09:16:30.000Z",
      }
    ],
  },

  // Atendimento 2
  {
    id: 402,
    type: "Atendimento",
    description: "Quero entender como remarcar uma prova.",
    created_at: "2025-02-01T11:15:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Como remarco uma prova?",
        timestamp: "2025-02-01T11:16:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Basta abrir solicitação no portal e justificar sua ausência.",
        timestamp: "2025-02-01T11:17:25.000Z",
      },
    ],
  },

  // Atendimento 3
  {
    id: 403,
    type: "Financeiro",
    description: "Quero gerar o boleto da mensalidade deste mês.",
    created_at: "2025-02-03T08:22:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Como gero o boleto deste mês?",
        timestamp: "2025-02-03T08:22:30.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Você encontra o boleto no portal financeiro da instituição.",
        timestamp: "2025-02-03T08:23:15.000Z",
      },
    ],
  },

  // Atendimento 4
  {
    id: 404,
    type: "Atividades",
    description: "Tenho dúvidas sobre horas complementares.",
    created_at: "2025-02-04T10:00:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Quantas horas complementares preciso completar?",
        timestamp: "2025-02-04T10:01:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Você precisa completar 120 horas no total.",
        timestamp: "2025-02-04T10:02:10.000Z",
      },
    ],
  },

  // Atendimento 5
  {
    id: 405,
    type: "Biblioteca",
    description: "Quero saber se há multa no meu empréstimo.",
    created_at: "2025-02-05T13:50:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Tenho alguma multa na biblioteca?",
        timestamp: "2025-02-05T13:51:20.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Não, está tudo regular.",
        timestamp: "2025-02-05T13:52:40.000Z",
      },
    ],
  },

  // Atendimento 6
  {
    id: 406,
    type: "Atendimento",
    description: "Dúvida sobre troca de turma.",
    created_at: "2025-02-06T09:12:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Posso trocar de turma?",
        timestamp: "2025-02-06T09:12:35.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Sim, mediante disponibilidade de vagas.",
        timestamp: "2025-02-06T09:13:50.000Z",
      },
    ],
  },

  // Atendimento 7
  {
    id: 407,
    type: "Estágio",
    description: "Preciso validar meu termo de estágio.",
    created_at: "2025-02-07T15:30:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Meu termo já foi validado?",
        timestamp: "2025-02-07T15:31:10.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Sim, validado hoje de manhã.",
        timestamp: "2025-02-07T15:32:20.000Z",
      },
    ],
  },

  // Atendimento 8
  {
    id: 408,
    type: "TI",
    description: "Erro ao acessar o portal.",
    created_at: "2025-02-08T08:00:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "O portal está com erro 500.",
        timestamp: "2025-02-08T08:00:45.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "O sistema já está sendo normalizado. Tente novamente em alguns minutos.",
        timestamp: "2025-02-08T08:02:00.000Z",
      },
    ],
  },

  // Atendimento 9
  {
    id: 409,
    type: "Atendimento",
    description: "Preciso saber quando abrem as inscrições de monitoria.",
    created_at: "2025-02-09T10:45:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Quando abrem as inscrições da monitoria?",
        timestamp: "2025-02-09T10:45:30.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Abrirão no dia 15 deste mês.",
        timestamp: "2025-02-09T10:47:05.000Z",
      },
    ],
  },

  // Atendimento 10
  {
    id: 410,
    type: "Documentação",
    description: "Enviei meu RG errado e quero substituir.",
    created_at: "2025-02-10T09:00:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Posso trocar o RG enviado?",
        timestamp: "2025-02-10T09:00:30.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Claro, reenvie o arquivo correto no portal.",
        timestamp: "2025-02-10T09:01:55.000Z",
      },
    ],
  },

  // Atendimento 11
  {
    id: 411,
    type: "Financeiro",
    description: "Dúvida sobre desconto de pontualidade.",
    created_at: "2025-02-11T14:20:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Tenho direito ao desconto de pontualidade?",
        timestamp: "2025-02-11T14:20:45.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Sim, desde que pague até o dia 5.",
        timestamp: "2025-02-11T14:22:10.000Z",
      },
    ],
  },

  // Atendimento 12
  {
    id: 412,
    type: "Atividades",
    description: "Quero confirmar se meu relatório foi aprovado.",
    created_at: "2025-02-12T16:30:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Meu relatório foi aprovado?",
        timestamp: "2025-02-12T16:31:10.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Sim, parabéns!",
        timestamp: "2025-02-12T16:32:40.000Z",
      },
    ],
  },

  // Atendimento 13
  {
    id: 413,
    type: "TI",
    description: "Não consigo acessar meu e-mail institucional.",
    created_at: "2025-02-13T07:40:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Meu e-mail institucional não entra.",
        timestamp: "2025-02-13T07:40:25.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Senha redefinida. Tente novamente.",
        timestamp: "2025-02-13T07:41:30.000Z",
      },
    ],
  },

  // Atendimento 14
  {
    id: 414,
    type: "Estágio",
    description: "Preciso atualizar meu supervisor no sistema.",
    created_at: "2025-02-14T12:05:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Como atualizo meu supervisor?",
        timestamp: "2025-02-14T12:06:00.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Envie o novo contrato e atualizamos para você.",
        timestamp: "2025-02-14T12:07:20.000Z",
      },
    ],
  },

  // Atendimento 15
  {
    id: 415,
    type: "Atendimento",
    description: "Quero verificar meu desempenho geral no curso.",
    created_at: "2025-02-15T10:10:00.000Z",
    status: "FINISHED",

    student: {
      id: 900,
      name: "Lucas Andrade",
      email: "lucas.andrade@example.com",
      phone: [{ id: 1, user_id: 900, value: "62988887777" }],
      ra: [
        {
          id: 1,
          user_id: 900,
          value: "9988776",
          course: "Análise e Desenvolvimento de Sistemas",
          class: "C",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "aluno",
        conteudo: "Como vejo meu desempenho geral?",
        timestamp: "2025-02-15T10:11:12.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "No portal, aba 'Desempenho Acadêmico'.",
        timestamp: "2025-02-15T10:12:45.000Z",
      },
    ],
  },
  {
    id: 416,
    type: "Atendimento",
    description: "Teste de atendimento adicional para paginação.",
    created_at: "2025-02-16T10:00:00.000Z",
    status: "FINISHED",

    student: {
      id: 901,
      name: "Ana Paula Souza",
      email: "aninhasouzinha@gmail.com",
      phone: [{ id: 1, user_id: 901, value: "62991112233" }],
      ra: [
        {
          id: 1,
          user_id: 901,
          value: "1122334",
          course: "Engenharia de Software",
          class: "D",
          semester: "3º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },

    respostas: [
      {
        remetente: "coordenador",
        conteudo: "Olá Ana, como posso ajudar você hoje?",
        timestamp: "2025-02-16T10:01:00.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Só queria testar mais um atendimento para ver a paginação.",
        timestamp: "2025-02-16T10:02:15.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Entendido! Fique à vontade para qualquer dúvida futura.",
        timestamp: "2025-02-16T10:03:30.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Obrigada! Tenha um bom dia.",
        timestamp: "2025-02-16T10:04:45.000Z",
      }
    ],
  },
  {
    id: 417,
    type: "Atendimento",
    description: "Teste de atendimento extra para paginação.",
    created_at: "2025-02-17T11:00:00.000Z",
    status: "FINISHED",

    student: {
      id: 902,
      name: "Carlos Eduardo Lima",
      email: "carlinhosmaia@gmail.com",
      phone: [{ id: 1, user_id: 902, value: "62992223344" }],
      ra: [
        {
          id: 1,
          user_id: 902,
          value: "2233445",
          course: "Ciência da Computação",
          class: "E",
          semester: "2º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    respostas: [
      {
        remetente: "coordenador",
        conteudo: "Olá Carlos, em que posso ajudar você hoje?",
        timestamp: "2025-02-17T11:01:00.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Estou apenas testando mais um atendimento para ver a paginação.",
        timestamp: "2025-02-17T11:02:20.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Perfeito! Fique à vontade para qualquer dúvida futura.",
        timestamp: "2025-02-17T11:03:40.000Z",
      },
      {
        remetente: "aluno",
        conteudo: "Obrigado! Tenha um ótimo dia.",
        timestamp: "2025-02-17T11:04:55.000Z",
      },
      {
        remetente: "coordenador",
        conteudo: "Igualmente, Carlos! Até mais.",
        timestamp: "2025-02-17T11:05:30.000Z",
      }
    ],
  }
];
