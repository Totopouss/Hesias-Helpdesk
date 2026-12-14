import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/", async (req, res) => {
  const nbTickets = await prisma.ticket.count();
  res.render("home", { nbTickets });
});

export default router;