// src/mocks/pendentes.ts
import type { Pergunta } from "types/legacy";

export const mockPendentes: Pergunta[] = [
  {
    id: 1,
    aluno: {
      nome: "João da Silva",
      matricula: "2023001",
      telefone: "(62) 90000-0001",
      curso: "Engenharia de Software",
      semestre: "3º",
      turma: "'A' (Noturno)"
    },
    topico: "Provas",
    data: "Ontem",
    hora: "17:40",
    conteudo: "Quando será a prova de recuperação?",
  },
  {
    id: 2,
    aluno: {
      nome: "Maria Oliveira",
      matricula: "2023002",
      telefone: "(62) 90000-0002",
      curso: "Sistemas de Informação",
      semestre: "2º",
      turma: "'B' (Diurno)"
    },
    topico: "Trabalho",
    data: "Hoje",
    hora: "09:30",
    conteudo: "Qual o prazo para entrega do trabalho de banco de dados?",
  },
  {
    id: 3,
    aluno: {
      nome: "Carlos Pereira",
      matricula: "2023003",
      telefone: "(62) 90000-0003",
      curso: "Engenharia de Software",
      semestre: "1º",
      turma: "'C' (Noturno)"
    },
    topico: "Aulas",
    data: "Hoje",
    hora: "11:00",
    conteudo: "Haverá aula na sexta-feira?",
  },
];
