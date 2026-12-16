import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { erreurHttp } from "../lib/httpError.js";
import {
  ticketSchema,
  statusSchema,
  idSchema,
  changerStatutSchema,
  commentaireSchema,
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

router.use(requireAuth);

function lireId(param) {
  const result = idSchema.safeParse(param);
  if (!result.success) {
    throw erreurHttp(404, "Ticket introuvable");
  }
  return result.data;
}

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
  res.render("tickets", { tickets, status });
});

router.get("/new", (req, res) => {
  res.render("ticket-new", { erreur: null, valeurs: {} });
});

router.post("/", async (req, res) => {
  const result = ticketSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).render("ticket-new", {
      erreur: result.error.issues[0].message,
      valeurs: req.body,
    });
  }

  const ticket = await creerTicket(req.user.id, result.data);
  res.redirect(`/tickets/${ticket.id}`);
});

router.get("/:id", async (req, res) => {
  const id = lireId(req.params.id);

  const ticket = await trouverTicket(id, req.user);
  if (!ticket) {
    throw erreurHttp(404, "Ticket introuvable");
  }

  res.render("ticket", { ticket, erreur: null });
});

router.post("/:id/commentaires", async (req, res) => {
  const id = lireId(req.params.id);

  const result = commentaireSchema.safeParse(req.body);
  if (!result.success) {
    const ticket = await trouverTicket(id, req.user);
    if (!ticket) {
      throw erreurHttp(404, "Ticket introuvable");
    }
    return res.status(400).render("ticket", {
      ticket,
      erreur: result.error.issues[0].message,
    });
  }

  await ajouterCommentaire(id, req.user, result.data.texte);
  res.redirect(`/tickets/${id}`);
});

router.post("/:id/prendre", async (req, res) => {
  const id = lireId(req.params.id);
  await prendreTicket(id, req.user);
  res.redirect(`/tickets/${id}`);
});

router.post("/:id/statut", async (req, res) => {
  const id = lireId(req.params.id);

  const result = changerStatutSchema.safeParse(req.body);
  if (!result.success) {
    throw erreurHttp(400, "Statut invalide");
  }

  await changerStatut(id, req.user, result.data.status);
  res.redirect(`/tickets/${id}`);
});

export default router;
