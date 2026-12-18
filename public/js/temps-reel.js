const conteneur = document.getElementById("notifications");
const moi = Number(conteneur.dataset.userId);
const socket = io();

const titreTicket = document.querySelector("[data-ticket-id]");
const ticketId = titreTicket ? Number(titreTicket.dataset.ticketId) : null;
const listeTickets = document.getElementById("liste-tickets");

socket.on("connect", () => {
  if (ticketId) {
    socket.emit("ticket:rejoindre", ticketId);
  }
});

socket.on("disconnect", (raison) => {
  if (raison === "io server disconnect") {
    socket.connect();
  }
});

function notifier(message, lien) {
  const boite = document.createElement("div");
  boite.style.cssText = "background:#fff3cd;border:1px solid #999;padding:8px;margin-bottom:6px";

  if (lien) {
    const a = document.createElement("a");
    a.href = lien;
    a.textContent = message;
    boite.appendChild(a);
  } else {
    boite.textContent = message;
  }

  conteneur.appendChild(boite);
  setTimeout(() => boite.remove(), 8000);
}

function comparer(a, b) {
  return (
    Number(a.dataset.assigne) - Number(b.dataset.assigne) ||
    Number(b.dataset.poids) - Number(a.dataset.poids) ||
    Number(a.dataset.date) - Number(b.dataset.date)
  );
}

function placerLigne(ligne) {
  const suivante = [...listeTickets.rows].find((autre) => autre !== ligne && comparer(ligne, autre) < 0);
  listeTickets.insertBefore(ligne, suivante ?? null);
}

function cellule(texte, classe) {
  const td = document.createElement("td");
  td.textContent = texte;
  if (classe) {
    td.className = classe;
  }
  return td;
}

socket.on("ticket:nouveau", (ticket) => {
  if (!listeTickets || listeTickets.dataset.tri !== "technicien") {
    return;
  }
  if (listeTickets.dataset.filtre && listeTickets.dataset.filtre !== ticket.status) {
    return;
  }

  const poids = { HAUTE: 3, NORMALE: 2, BASSE: 1 };
  const ligne = document.createElement("tr");
  ligne.dataset.id = ticket.id;
  ligne.dataset.assigne = 0;
  ligne.dataset.poids = poids[ticket.priority];
  ligne.dataset.date = new Date(ticket.createdAt).getTime();

  const tdTitre = document.createElement("td");
  const lien = document.createElement("a");
  lien.href = `/tickets/${ticket.id}`;
  lien.textContent = ticket.titre;
  tdTitre.appendChild(lien);

  ligne.append(
    tdTitre,
    cellule(ticket.auteurEmail),
    cellule("non assigné", "col-technicien"),
    cellule(ticket.status, "col-statut"),
    cellule(ticket.priority),
    cellule("0", "col-commentaires"),
    cellule(new Date(ticket.createdAt).toLocaleString("fr-FR")),
  );

  placerLigne(ligne);
  document.getElementById("aucun-ticket").style.display = "none";
});

socket.on("ticket:statut", (donnees) => {
  if (ticketId === donnees.ticketId) {
    document.getElementById("ticket-statut").textContent = donnees.status;
    document.getElementById("ticket-technicien").textContent =
      donnees.technicienEmail ?? "pas encore assigné";
  }

  const ligne = listeTickets
    ? listeTickets.querySelector(`tr[data-id="${donnees.ticketId}"]`)
    : null;
  if (ligne) {
    ligne.querySelector(".col-statut").textContent = donnees.status;
    const colTechnicien = ligne.querySelector(".col-technicien");
    if (colTechnicien) {
      colTechnicien.textContent = donnees.technicienEmail ?? "non assigné";
    }
    if (listeTickets.dataset.tri === "technicien") {
      ligne.dataset.assigne = donnees.technicienEmail ? 1 : 0;
      placerLigne(ligne);
    }
  }

  if (donnees.auteurId === moi && donnees.acteurId !== moi) {
    notifier(`Votre ticket « ${donnees.titre} » est maintenant ${donnees.status}`, `/tickets/${donnees.ticketId}`);
  }
});

socket.on("commentaire:nouveau", (commentaire) => {
  if (ticketId === commentaire.ticketId) {
    const zone = document.getElementById("commentaires");
    if (!zone.querySelector(`[data-id="${commentaire.id}"]`)) {
      const bloc = document.createElement("div");
      bloc.dataset.id = commentaire.id;

      const entete = document.createElement("p");
      const auteur = document.createElement("strong");
      auteur.textContent = commentaire.auteurEmail;
      entete.append(auteur, ` le ${new Date(commentaire.createdAt).toLocaleString("fr-FR")}`);

      const texte = document.createElement("p");
      texte.style.whiteSpace = "pre-wrap";
      texte.textContent = commentaire.texte;

      bloc.append(entete, texte, document.createElement("hr"));
      zone.appendChild(bloc);

      document.getElementById("aucun-commentaire").style.display = "none";
      document.getElementById("nb-commentaires").textContent = zone.children.length;
    }
  }

  const ligne = listeTickets
    ? listeTickets.querySelector(`tr[data-id="${commentaire.ticketId}"]`)
    : null;
  if (ligne) {
    const colonne = ligne.querySelector(".col-commentaires");
    colonne.textContent = Number(colonne.textContent) + 1;
  }

  if (commentaire.ticketAuteurId === moi && commentaire.auteurId !== moi) {
    notifier(`Nouveau commentaire sur « ${commentaire.titre} »`, `/tickets/${commentaire.ticketId}`);
  }
});
