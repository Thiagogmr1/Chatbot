// src/mocks/pendentes.ts
import type { Pergunta } from "../types/legacy";

export const mockPendentes: Pergunta[] = [
  {
    id: 1,
    type: "Documentação",
    description: "Gostaria de saber quando poderei entregar meus documentos pendentes. Estou fazendo uma pergunta ridiculamente grande para que possamos testar o comportamento do componente de interface do usuário quando lidamos com descrições extensas. Espero que tudo funcione bem e que o texto seja exibido corretamente, sem quebrar o layout ou causar problemas de usabilidade. Obrigado por sua atenção a este assunto!",
    created_at: "2025-02-15T14:22:00.000Z",
    student: {
      id: 101,
      name: "Ana Paula Mendes",
      email: "ana.mendes@example.com",
      phone: [{ id: 1, user_id: 101, value: "62981559694" }],
      ra: [
        {
          id: 1,
          user_id: 101,
          value: "1234567",
          course: "Engenharia de Software",
          class: "A",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 2,
    type: "Financeiro",
    description: "Meu boleto ainda não foi gerado no portal.",
    created_at: "2025-02-17T09:10:00.000Z",
    student: {
      id: 102,
      name: "Carlos Eduardo Silva",
      email: "carlos.silva@example.com",
      phone: [{ id: 2, user_id: 102, value: "11976543210" }],
      ra: [
        {
          id: 2,
          user_id: 102,
          value: "9876543",
          course: "Direito",
          class: "B",
          semester: "2º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 3,
    type: "Matrícula",
    description: "Estou com problema para finalizar minha matrícula.",
    created_at: "2025-02-17T16:45:00.000Z",
    student: {
      id: 103,
      name: "Juliana Araújo",
      email: "juliana.araujo@example.com",
      phone: [{ id: 3, user_id: 103, value: "11999998888" }],
      ra: [
        {
          id: 3,
          user_id: 103,
          value: "6543211",
          course: "Psicologia",
          class: "C",
          semester: "6º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },
    {
    id: 4,
    type: "Secretaria",
    description: "Preciso de uma declaração de matrícula atualizada.",
    created_at: "2025-02-19T10:30:00.000Z",
    student: {
      id: 104,
      name: "Rafael Gomes",
      email: "rafael.gomes@example.com",
      phone: [{ id: 4, user_id: 104, value: "11988887777" }],
      ra: [
        {
          id: 4,
          user_id: 104,
          value: "1122334",
          course: "Administração",
          class: "A",
          semester: "3º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 5,
    type: "Acesso ao Portal",
    description: "Não estou conseguindo acessar o portal do aluno. Diz que minha senha está incorreta.",
    created_at: "2025-02-20T08:15:00.000Z",
    student: {
      id: 105,
      name: "Mariana Souza",
      email: "mariana.souza@example.com",
      phone: [{ id: 5, user_id: 105, value: "11977776666" }],
      ra: [
        {
          id: 5,
          user_id: 105,
          value: "7788991",
          course: "Sistemas de Informação",
          class: "B",
          semester: "1º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 6,
    type: "Financeiro",
    description: "Há uma cobrança duplicada no meu histórico de pagamentos.",
    created_at: "2025-02-20T14:50:00.000Z",
    student: {
      id: 106,
      name: "Bruno Ferreira",
      email: "bruno.ferreira@example.com",
      phone: [{ id: 6, user_id: 106, value: "11966665555" }],
      ra: [
        {
          id: 6,
          user_id: 106,
          value: "4455667",
          course: "Ciências Contábeis",
          class: "C",
          semester: "5º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 7,
    type: "Biblioteca",
    description: "O sistema está dizendo que não devolvi um livro, mas já devolvi há dias.",
    created_at: "2025-02-21T11:05:00.000Z",
    student: {
      id: 107,
      name: "Letícia Moreira",
      email: "leticia.moreira@example.com",
      phone: [{ id: 7, user_id: 107, value: "11955554444" }],
      ra: [
        {
          id: 7,
          user_id: 107,
          value: "9988776",
          course: "Letras",
          class: "A",
          semester: "7º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 8,
    type: "Aproveitamento de Estudos",
    description: "Gostaria de saber se meu histórico de outra instituição já foi avaliado.",
    created_at: "2025-02-21T17:40:00.000Z",
    student: {
      id: 108,
      name: "Thiago Ribeiro",
      email: "thiago.ribeiro@example.com",
      phone: [{ id: 8, user_id: 108, value: "11944443333" }],
      ra: [
        {
          id: 8,
          user_id: 108,
          value: "2233445",
          course: "Engenharia Civil",
          class: "D",
          semester: "2º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 9,
    type: "Certificado",
    description: "Quando estará disponível meu certificado de conclusão do curso de extensão?",
    created_at: "2025-02-22T13:25:00.000Z",
    student: {
      id: 109,
      name: "Paula Fernandes",
      email: "paula.fernandes@example.com",
      phone: [{ id: 9, user_id: 109, value: "11933332222" }],
      ra: [
        {
          id: 9,
          user_id: 109,
          value: "5566778",
          course: "Pedagogia",
          class: "A",
          semester: "8º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },

  {
    id: 10,
    type: "Matrícula",
    description: "Estou tentando trocar meu turno para o noturno, mas o sistema não permite.",
    created_at: "2025-02-23T09:55:00.000Z",
    student: {
      id: 110,
      name: "Gustavo Andrade",
      email: "gustavo.andrade@example.com",
      phone: [{ id: 10, user_id: 110, value: "11922221111" }],
      ra: [
        {
          id: 10,
          user_id: 110,
          value: "3344556",
          course: "Marketing",
          class: "B",
          semester: "4º",
        },
      ],
      situation: "Ativo",
      role: "Aluno",
    },
    status: "PENDING"
  },
];
