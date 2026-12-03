import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (req, res) => {
  const nbTickets = await prisma.ticket.count();
  res.render("home", { nom: "Thomas", nbTickets });
});

export default router;