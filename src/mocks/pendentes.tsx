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
      turma: "'A' (Matutino)"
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
      turma: "'B' (Noturno)"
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
  {
    id: 4,
    aluno: {
      nome: "Juliana Santos",
      matricula: "2023004",
      telefone: "(62) 90000-0004",
      curso: "Engenharia de Software",
      semestre: "2º",
      turma: "'A' (Matutino)"
    },
    topico: "Provas",
    data: "Ontem",
    hora: "14:30",
    conteudo: "Quando será aplicada a prova de recuperação da disciplina de Cálculo?",
  },
  {
    id: 5,
    aluno: {
      nome: "Rafael Almeida",
      matricula: "2023005",
      telefone: "(62) 90000-0005",
      curso: "Engenharia de Software",
      semestre: "3º",
      turma: "'B' (Vespertino)"
    },
    topico: "Atividades",
    data: "Hoje",
    hora: "09:45",
    conteudo: "Professor, a atividade prática de hoje pode ser entregue até amanhã?",
  },
  {
    id: 6,
    aluno: {
      nome: "Larissa Gomes",
      matricula: "2023006",
      telefone: "(62) 90000-0006",
      curso: "Ciência da Computação",
      semestre: "2º",
      turma: "'A' (Matutino)"
    },
    topico: "Prova",
    data: "Hoje",
    hora: "10:10",
    conteudo: "Professor, a prova será presencial ou online?"
  },
  
  {
    id: 7,
    aluno: {
      nome: "Marcos Vinícius",
      matricula: "2023007",
      telefone: "(62) 90000-0007",
      curso: "Engenharia de Software",
      semestre: "5º",
      turma: "'C' (Noturno)"
    },
    topico: "Nota",
    data: "Ontem",
    hora: "19:30",
    conteudo: "Boa noite! Gostaria de saber quando as notas da última avaliação serão lançadas."
  },
  
  {
    id: 8,
    aluno: {
      nome: "Beatriz Ferreira",
      matricula: "2023008",
      telefone: "(62) 90000-0008",
      curso: "Sistemas de Informação",
      semestre: "4º",
      turma: "'A' (Vespertino)"
    },
    topico: "Projeto",
    data: "Hoje",
    hora: "08:25",
    conteudo: "Oi, professor! O projeto final deve ser entregue individualmente ou em grupo?"
  },
  
  {
    id: 9,
    aluno: {
      nome: "Lucas Santos",
      matricula: "2023009",
      telefone: "(62) 90000-0009",
      curso: "Engenharia de Computação",
      semestre: "6º",
      turma: "'B' (Noturno)"
    },
    topico: "Reunião",
    data: "Hoje",
    hora: "11:15",
    conteudo: "Poderíamos marcar uma reunião para revisar o andamento do projeto?"
  },
  
  {
    id: 10,
    aluno: {
      nome: "Camila Costa",
      matricula: "2023010",
      telefone: "(62) 90000-0010",
      curso: "Engenharia de Software",
      semestre: "1º",
      turma: "'A' (Matutino)"
    },
    topico: "Dúvida",
    data: "Ontem",
    hora: "14:05",
    conteudo: "Tenho uma dúvida sobre o conteúdo da última aula, posso tirar com o senhor agora à tarde?"
  },
  {
    id: 11,
    aluno: {
      nome: "Isabela Martins",
      matricula: "2023011",
      telefone: "(62) 90000-0011",
      curso: "Análise e Desenvolvimento de Sistemas",
      semestre: "3º",
      turma: "'C' (Vespertino)"
    },
    topico: "Entrega de Trabalho",
    data: "Hoje",
    hora: "16:20",
    conteudo: "Professor, tive um imprevisto e não consegui enviar o trabalho a tempo. Posso entregar ainda hoje à noite?"
  },
  
  {
    id: 12,
    aluno: {
      nome: "Pedro Henrique",
      matricula: "2023012",
      telefone: "(62) 90000-0012",
      curso: "Engenharia de Software",
      semestre: "4º",
      turma: "'B' (Noturno)"
    },
    topico: "Matéria",
    data: "Hoje",
    hora: "17:05",
    conteudo: "Boa tarde, professor! O conteúdo da próxima prova vai incluir a parte de banco de dados relacional?"
  }  
  
];
