import type { User, Ticket } from "./domain";
import type { Aluno, Pergunta } from "./legacy";

export function mapUserToAluno(user: User): Aluno {
  const ra = user.ra?.[0];
  const phone = user.phone?.[0];

  return {
    nome: user.name,
    matricula: ra?.value ?? "Sem RA",
    telefone: phone?.value ?? "Sem telefone",
    curso: ra?.course ?? "Não informado",
    semestre: ra?.semester ? `${ra.semester}º Período` : "Não informado",
    turma: ra?.class ?? "Não informado",
  };
}

export function mapTicketToPergunta(ticket: Ticket, user: User): Pergunta {
  return {
    id: ticket.id,
    aluno: mapUserToAluno(user),
    topico: ticket.type,
    data: new Date(ticket.created_at).toLocaleDateString("pt-BR"),
    hora: new Date(ticket.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    conteudo: ticket.description,
    resposta: ticket.ticket_comments?.map(c => c.comment) ?? [],
  };
}