import { prisma } from "../lib/prisma.js";
import { erreurHttp } from "../lib/httpError.js";
import { deconnecterUtilisateur } from "../lib/notifier.js";

export function listerUtilisateurs() {
  return prisma.user.findMany({
    select: { id: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });
}

async function trouverCible(id, admin) {
  if (id === admin.id) {
    throw erreurHttp(409, "Vous ne pouvez pas modifier ou supprimer votre propre compte");
  }

  const cible = await prisma.user.findUnique({ where: { id } });
  if (!cible) {
    throw erreurHttp(404, "Utilisateur introuvable");
  }
  return cible;
}

export async function changerRole(id, admin, role) {
  await trouverCible(id, admin);

  const utilisateur = await prisma.user.update({
    where: { id },
    data: { role },
    select: { id: true, email: true, role: true },
  });

  deconnecterUtilisateur(id);
  return utilisateur;
}

export async function supprimerUtilisateur(id, admin) {
  await trouverCible(id, admin);

  await prisma.$transaction([
    prisma.ticket.updateMany({
      where: { technicienId: id, status: "EN_COURS" },
      data: { status: "OUVERT" },
    }),
    prisma.user.delete({ where: { id } }),
  ]);

  deconnecterUtilisateur(id);
}
