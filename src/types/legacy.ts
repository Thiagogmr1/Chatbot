// tipos legados (que não são usados no backend, mas são usados no frontend)

export interface Aluno {
    nome: string;
    matricula: string;
    telefone: string;
    curso: string;
    semestre: string;
    turma: string;
}
  
export interface Pergunta {
    id: number;
    aluno: Aluno;
    topico: string;
    data: string;
    hora: string;
    conteudo: string;
    resposta?: string[];
}  