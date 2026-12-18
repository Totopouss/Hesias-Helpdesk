import { prisma } from "../lib/prisma.js";
import { erreurHttp } from "../lib/httpError.js";
import { ticketCree, ticketMisAJour, commentaireAjoute } from "../lib/notifier.js";

const POIDS_PRIORITE = { HAUTE: 3, NORMALE: 2, BASSE: 1 };

const TRANSITIONS_TECHNICIEN = {
  EN_COURS: ["RESOLU"],
  RESOLU: ["FERME"],
};

const AVEC_TECHNICIEN = { technicien: { select: { email: true } } };

function estTechnicien(user) {
  return user.role === "TECH" || user.role === "ADMIN";
}

export async function creerTicket(auteurId, donnees) {
  const ticket = await prisma.ticket.create({
    data: { ...donnees, auteurId },
    include: { auteur: { select: { email: true } } },
  });

  ticketCree(ticket);
  return ticket;
}

export async function listerTickets(user, status) {
  const inclusions = {
    _count: { select: { commentaires: true } },
    auteur: { select: { email: true } },
    technicien: { select: { email: true } },
  };

  if (!estTechnicien(user)) {
    return prisma.ticket.findMany({
      where: { auteurId: user.id, status },
      orderBy: { createdAt: "desc" },
      include: inclusions,
    });
  }

  const tickets = await prisma.ticket.findMany({
    where: { status },
    include: inclusions,
  });

  return tickets.sort(
    (a, b) =>
      (a.technicienId === null ? 0 : 1) - (b.technicienId === null ? 0 : 1) ||
      POIDS_PRIORITE[b.priority] - POIDS_PRIORITE[a.priority] ||
      a.createdAt - b.createdAt,
  );
}

export function trouverTicket(id, user) {
  const where = estTechnicien(user) ? { id } : { id, auteurId: user.id };

  return prisma.ticket.findFirst({
    where,
    include: {
      auteur: { select: { email: true } },
      technicien: { select: { email: true } },
      commentaires: {
        orderBy: { createdAt: "asc" },
        include: { auteur: { select: { email: true } } },
      },
    },
  });
}

export async function ajouterCommentaire(ticketId, user, texte) {
  const ticket = await prisma.ticket.findUnique({ where: { id: ticketId } });
  const estAuteur = ticket !== null && ticket.auteurId === user.id;

  if (!ticket || (!estTechnicien(user) && !estAuteur)) {
    throw erreurHttp(404, "Ticket introuvable");
  }
  if (ticket.status === "FERME") {
    throw erreurHttp(409, "Un ticket fermé ne se commente plus");
  }

  const commentaire = await prisma.comment.create({
    data: { texte, ticketId, auteurId: user.id },
    include: { auteur: { select: { email: true } } },
  });

  commentaireAjoute(commentaire, ticket);
  return commentaire;
}

export async function prendreTicket(id, user) {
  if (!estTechnicien(user)) {
    throw erreurHttp(403, "Réservé aux techniciens");
  }

  const ticket = await prisma.ticket.findUnique({ where: { id } });
  if (!ticket) {
    throw erreurHttp(404, "Ticket introuvable");
  }
  if (ticket.status === "FERME") {
    throw erreurHttp(409, "Un ticket fermé ne change plus");
  }
  if (ticket.status === "RESOLU") {
    throw erreurHttp(409, "Un ticket résolu ne peut pas être repris");
  }
  if (ticket.technicienId === user.id) {
    throw erreurHttp(409, "Vous avez déjà pris ce ticket en charge");
  }
  if (ticket.technicienId !== null && user.role !== "ADMIN") {
    throw erreurHttp(403, "Ce ticket est déjà pris en charge par un autre technicien");
  }

  const misAJour = await prisma.ticket.update({
    where: { id },
    data: { technicienId: user.id, status: "EN_COURS" },
    include: AVEC_TECHNICIEN,
  });

  ticketMisAJour(misAJour, user.id);
  return misAJour;
}

export async function changerStatut(id, user, nouveauStatut) {
  const ticket = await prisma.ticket.findUnique({ where: { id } });
  const estAuteur = ticket !== null && ticket.auteurId === user.id;

  if (!ticket || (!estTechnicien(user) && !estAuteur)) {
    throw erreurHttp(404, "Ticket introuvable");
  }
  if (ticket.status === "FERME") {
    throw erreurHttp(409, "Un ticket fermé ne change plus");
  }

  if (ticket.status === "RESOLU" && nouveauStatut === "OUVERT") {
    if (!estAuteur) {
      throw erreurHttp(403, "Seul l'auteur peut rouvrir un ticket");
    }
    const rouvert = await prisma.ticket.update({
      where: { id },
      data: { status: "OUVERT", technicienId: null },
      include: AVEC_TECHNICIEN,
    });
    ticketMisAJour(rouvert, user.id);
    return rouvert;
  }

  if (!estTechnicien(user)) {
    throw erreurHttp(403, "Réservé aux techniciens");
  }

  const autorises = TRANSITIONS_TECHNICIEN[ticket.status] ?? [];
  if (!autorises.includes(nouveauStatut)) {
    throw erreurHttp(409, `Passage de ${ticket.status} à ${nouveauStatut} impossible`);
  }

  if (ticket.technicienId !== user.id && user.role !== "ADMIN") {
    throw erreurHttp(403, "Ce ticket est pris en charge par un autre technicien");
  }

  const misAJour = await prisma.ticket.update({
    where: { id },
    data: { status: nouveauStatut },
    include: AVEC_TECHNICIEN,
  });

  ticketMisAJour(misAJour, user.id);
  return misAJour;
}
