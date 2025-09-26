/*
| > Autor dos Comentários: Thiago Gabriel Marques Rodrigues - FTT
| > Data dos Comentários: 28/08/2025
|
|                       =========================================================
|                       ||                   BARRA DE PESQUISA                 ||
|                       =========================================================
|
| 1. O QUE É ESSE ARQUIVO?
| > R.: Esse arquivo contém funções auxiliares para filtrar a lista de alunos com base na busca do usuário.
|
| 
| 2. PARA QUE SERVE ESSE ARQUIVO?
| > R.: Permite filtrar alunos por nome, considerando múltiplas palavras (nomes), ignorando acentuação e letras maiúsculas e minúsculas.
|
|                       =========================================================
|                       ||      IMPORTAÇÕES DE BIBLIOTECAS E COMPONENTES       ||
|                       =========================================================
*/

// >> IMPORTAÇÃO DE BIBLIOTECAS <<
import type { Aluno } from '../types/legacy';

// >> IMPORTAÇÃO DE COMPONENTES <<
// Nenhum componente específico foi importado aqui.


export function removerAcentos(str: string): string { // Função para remover acentuação de uma string
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // Normaliza a string e remove os caracteres de acentuação
}

export function filtrarAlunos(alunos: Aluno[], busca: string): Aluno[] {
  const buscaLimpa = removerAcentos(busca.trim().toLowerCase()); // Remove acentuação, espaços extras e converte para minúsculas

  if (!buscaLimpa) return alunos; // Se a busca estiver vazia, retorna todos os alunos

  const palavrasBusca = buscaLimpa.split(' '); // Divide a busca em palavras individuais

  return alunos.filter(aluno => {
    const nomeLimpo = removerAcentos(aluno.nome.toLowerCase());
    const palavrasNome = nomeLimpo.split(' '); // Divide o nome do aluno em palavras individuais, ex: "João da Silva" -> ["joão", "da", "silva"]

    // TODAS as palavras da busca precisam corresponder ao INÍCIO de alguma palavra do nome
    return palavrasBusca.every(palavraBusca =>
      palavrasNome.some(palavraNome => palavraNome.startsWith(palavraBusca))
    );
  });
}

export default filtrarAlunos;