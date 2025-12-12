/*
| > Autor dos Comentários: Arthur Gabriel Peruchi Trindade - FTT
| > Data dos Comentários: 11/12/2025
|
|                       =========================================================
|                       ||                   FILTRO DE USUÁRIOS                ||
|                       =========================================================
|
| 1. O QUE É ESSE ARQUIVO?
| > R.: Contém funções auxiliares para filtrar a lista de tickets com base na busca do usuário.
|
| 2. PARA QUE SERVE ESSE ARQUIVO?
| > R.: Permite filtrar tickets por tópico, considerando múltiplas palavras, ignorando acentuação e letras maiúsculas e minúsculas.
|
*/

// >> IMPORTAÇÃO DE BIBLIOTECAS E COMPONENTES <<
import type { Pergunta } from '../../types/legacy';

// Função para remover acentuação
export function removerAcentos(str: string): string {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  
  export default function filtrarTickets(tickets: Pergunta[], busca: string): Pergunta[] {
    const buscaLimpa = removerAcentos(busca.trim().toLowerCase());
    if (!buscaLimpa) return tickets;
  
    const palavrasBusca = buscaLimpa.split(" ");
  
    return tickets.filter((ticket) => {
      const tipoLimpo = removerAcentos(ticket.type.toLowerCase());
      const palavrasTipo = tipoLimpo.split(" ");
  
      return palavrasBusca.every((palavraBusca) =>
        palavrasTipo.some((palavraTipo) => palavraTipo.startsWith(palavraBusca))
      );
    });
  }