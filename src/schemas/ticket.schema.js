import { z } from "zod";

export const ticketSchema = z.object({
  titre: z
    .string("Le titre est requis")
    .trim()
    .min(3, "Le titre doit faire au moins 3 caractères")
    .max(100, "Le titre doit faire 100 caractères maximum"),
  description: z
    .string("La description est requise")
    .trim()
    .min(10, "La description doit faire au moins 10 caractères")
    .max(2000, "La description doit faire 2000 caractères maximum"),
  priority: z.enum(["BASSE", "NORMALE", "HAUTE"], "Priorité invalide"),
});

export const statusSchema = z.enum(["OUVERT", "EN_COURS", "RESOLU", "FERME"], "Statut invalide");

export const idSchema = z.coerce.number().int().positive();

export const commentaireSchema = z.object({
  texte: z
    .string("Le commentaire est requis")
    .trim()
    .min(1, "Le commentaire ne peut pas être vide")
    .max(1000, "Le commentaire doit faire 1000 caractères maximum"),
});

export const modifierTicketApiSchema = z
  .object({
    status: statusSchema.optional(),
    technicienId: z.number("technicienId doit être un nombre").int().positive().optional(),
  })
  .refine(
    (donnees) => (donnees.status === undefined) !== (donnees.technicienId === undefined),
    "Fournir soit status, soit technicienId",
  );

export const changerStatutSchema = z.object({
  status: statusSchema,
});
