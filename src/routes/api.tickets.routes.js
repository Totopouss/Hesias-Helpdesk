import { Router } from "express";
import { requireAuthApi } from "../middleware/auth.js";
import { erreurHttp } from "../lib/httpError.js";
import { lireId } from "../lib/lireId.js";
import {
  ticketSchema,
  statusSchema,
  commentaireSchema,
  modifierTicketApiSchema,
} from "../schemas/ticket.schema.js";
import {
  creerTicket,
  listerTickets,
  trouverTicket,
  prendreTicket,
  changerStatut,
  ajouterCommentaire,
} from "../services/ticket.service.js";

const router = Router();

router.use(requireAuthApi);

router.get("/", async (req, res) => {
  let status;

  if (req.query.status) {
    const result = statusSchema.safeParse(req.query.status);
    if (!result.success) {
      throw erreurHttp(400, "Statut invalide");
    }
    status = result.data;
  }

  const tickets = await listerTickets(req.user, status);
  res.json(tickets);
});

router.get("/:id", async (req, res) => {
  const id = lireId(req.params.id);

  const ticket = await trouverTicket(id, req.user);
  if (!ticket) {
    throw erreurHttp(404, "Ticket introuvable");
  }

  res.json(ticket);
});

router.post("/", async (req, res) => {
  const result = ticketSchema.safeParse(req.body ?? {});
  if (!result.success) {
    throw erreurHttp(400, result.error.issues[0].message);
  }

  const ticket = await creerTicket(req.user.id, result.data);
  res.status(201).location(`/api/tickets/${ticket.id}`).json(ticket);
});

router.patch("/:id", async (req, res) => {
  const id = lireId(req.params.id);

  const result = modifierTicketApiSchema.safeParse(req.body ?? {});
  if (!result.success) {
    throw erreurHttp(400, result.error.issues[0].message);
  }

  const { status, technicienId } = result.data;
  let ticket;

  if (technicienId !== undefined) {
    if (technicienId !== req.user.id) {
      throw erreurHttp(403, "Vous ne pouvez vous assigner que vous-même");
    }
    ticket = await prendreTicket(id, req.user);
  } else {
    ticket = await changerStatut(id, req.user, status);
  }

  res.json(ticket);
});

router.post("/:id/comments", async (req, res) => {
  const id = lireId(req.params.id);

  const ticket = await trouverTicket(id, req.user);
  if (!ticket) {
    throw erreurHttp(404, "Ticket introuvable");
  }

  const result = commentaireSchema.safeParse(req.body ?? {});
  if (!result.success) {
    throw erreurHttp(400, result.error.issues[0].message);
  }

  const commentaire = await ajouterCommentaire(id, req.user, result.data.texte);
  res.status(201).json(commentaire);
});

export default router;
