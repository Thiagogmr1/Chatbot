/*
| > Autor dos Comentários: Arthur Gabriel Peruchi Trindade - FTT
| > Data dos Comentários: 18/11/2025
|
|                       =========================================================
|                       ||                   FILTRO DE USUÁRIOS                ||
|                       =========================================================
|
| 1. O QUE É ESSE ARQUIVO?
| > R.: Contém funções auxiliares para filtrar a lista de usuários com base na busca do usuário.
|
| 2. PARA QUE SERVE ESSE ARQUIVO?
| > R.: Permite filtrar usuários por nome, considerando múltiplas palavras (nomes), ignorando acentuação e letras maiúsculas e minúsculas.
|
*/

// Importa tipos necessários
import type { Course } from 'types/domain';

// Tipagem do usuário
export type UserType = {
    name: string;
    ra?: { value: string; course?: Course; class?: string | null; semester?: string | null }[];
    [key: string]: any; // Permite outros campos opcionais
  };

// Função para remover acentuação
export function removerAcentos(str: string): string {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
  
// Função para filtrar usuários pelo nome e RA
export default function filtrarUsuarios(
    users: UserType[],
    busca: string
  ): UserType[] {
    const buscaLimpa = removerAcentos(busca.trim().toLowerCase());
    if (!buscaLimpa) return users;
  
    const palavrasBusca = buscaLimpa.split(' ');
  
    return users.filter(user => {
      // Filtra pelo nome
      const nomeLimpo = removerAcentos(user.name.toLowerCase());
      const palavrasNome = nomeLimpo.split(' ');
      const nomeMatch = palavrasBusca.every(palavraBusca =>
        palavrasNome.some(palavraNome => palavraNome.startsWith(palavraBusca))
      );
  
      // Filtra pelo RA
      const raMatch = user.ra?.some(r => 
        r.value.toLowerCase().startsWith(buscaLimpa)
      );
  
      // Retorna true se bater no nome ou em qualquer RA
      return nomeMatch || raMatch;
    });
  }