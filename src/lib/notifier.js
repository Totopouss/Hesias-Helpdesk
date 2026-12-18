let io = null;

export function definirIo(instance) {
  io = instance;
}

export function ticketCree(ticket) {
  io?.to("techniciens").emit("ticket:nouveau", {
    id: ticket.id,
    titre: ticket.titre,
    priority: ticket.priority,
    status: ticket.status,
    auteurEmail: ticket.auteur.email,
    createdAt: ticket.createdAt,
  });
}

export function ticketMisAJour(ticket, acteurId) {
  io?.to("techniciens")
    .to(`ticket:${ticket.id}`)
    .to(`user:${ticket.auteurId}`)
    .emit("ticket:statut", {
      ticketId: ticket.id,
      titre: ticket.titre,
      status: ticket.status,
      technicienEmail: ticket.technicien ? ticket.technicien.email : null,
      auteurId: ticket.auteurId,
      acteurId,
    });
}

export function commentaireAjoute(commentaire, ticket) {
  io?.to("techniciens")
    .to(`ticket:${ticket.id}`)
    .to(`user:${ticket.auteurId}`)
    .emit("commentaire:nouveau", {
      id: commentaire.id,
      ticketId: ticket.id,
      titre: ticket.titre,
      ticketAuteurId: ticket.auteurId,
      auteurId: commentaire.auteurId,
      auteurEmail: commentaire.auteur.email,
      texte: commentaire.texte,
      createdAt: commentaire.createdAt,
    });
}

export function deconnecterUtilisateur(userId) {
  io?.in(`user:${userId}`).disconnectSockets();
}
