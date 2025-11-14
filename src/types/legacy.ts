// tipos legados (usados apenas no frontend)

export interface Aluno {
    nome: string;
    matricula: string;
    telefone: string;
    curso: string;
    semestre: string;
    turma: string;
  }
  
  export interface Resposta {
    remetente: "aluno" | "coordenador";
    conteudo: string;
  }
  
  export interface Pergunta {
    id: number;
    aluno: Aluno;
    topico: string;
    data: string;
    hora: string;
    conteudo: string;
    resposta?: Resposta[];
  }
  