import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

if (process.env.NODE_ENV === "production") {
  throw new Error("Le seed efface toutes les données : interdit en production");
}

async function creerUtilisateur(email, motDePasse, role) {
  const passwordHash = await bcrypt.hash(motDePasse, 10);
  return prisma.user.create({ data: { email, passwordHash, role } });
}

async function main() {
  await prisma.comment.deleteMany();
  await prisma.ticket.deleteMany();
  await prisma.user.deleteMany();

  await creerUtilisateur("admin@hesias.test", "Admin1234!", "ADMIN");
  const tech = await creerUtilisateur("tech@hesias.test", "Tech1234!", "TECH");
  const alice = await creerUtilisateur("alice@hesias.test", "User1234!", "USER");
  const bob = await creerUtilisateur("bob@hesias.test", "User1234!", "USER");

  await prisma.ticket.create({
    data: {
      titre: "Imprimante du 2e étage en panne",
      description: "L'imprimante indique un bourrage alors qu'il n'y a aucun papier coincé.",
      priority: "HAUTE",
      auteurId: alice.id,
    },
  });

  await prisma.ticket.create({
    data: {
      titre: "Wi-Fi qui coupe en salle Saint-Nectaire",
      description: "Le Wi-Fi se coupe toutes les dix minutes pendant les cours.",
      priority: "HAUTE",
      status: "EN_COURS",
      auteurId: alice.id,
      technicienId: tech.id,
      commentaires: {
        create: [
          { texte: "Je regarde la borne de la salle.", auteurId: tech.id },
          { texte: "Merci, ça a encore coupé ce matin.", auteurId: alice.id },
        ],
      },
    },
  });

  await prisma.ticket.create({
    data: {
      titre: "Compte Microsoft bloqué",
      description: "Mon mot de passe est refusé depuis hier.",
      priority: "NORMALE",
      status: "RESOLU",
      auteurId: bob.id,
      technicienId: tech.id,
      commentaires: {
        create: [{ texte: "Mot de passe réinitialisé, vous pouvez réessayer.", auteurId: tech.id }],
      },
    },
  });

  await prisma.ticket.create({
    data: {
      titre: "Souris sans fil défectueuse",
      description: "Le curseur saute et la souris se déconnecte.",
      priority: "BASSE",
      status: "FERME",
      auteurId: bob.id,
      technicienId: tech.id,
      commentaires: {
        create: [{ texte: "Piles changées, tout est bon.", auteurId: tech.id }],
      },
    },
  });

  console.log("Seed terminé : 4 comptes, 4 tickets, 4 commentaires");
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
