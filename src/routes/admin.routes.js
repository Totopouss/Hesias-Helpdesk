import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { erreurHttp } from "../lib/httpError.js";
import { lireId } from "../lib/lireId.js";
import { changerRoleSchema } from "../schemas/user.schema.js";
import {
  listerUtilisateurs,
  changerRole,
  supprimerUtilisateur,
} from "../services/user.service.js";

const router = Router();

router.use(requireAuth, requireRole("ADMIN"));

router.get("/", async (req, res) => {
  const utilisateurs = await listerUtilisateurs();
  res.render("admin-users", { utilisateurs });
});

router.post("/:id/role", async (req, res) => {
  const id = lireId(req.params.id, "Utilisateur introuvable");

  const result = changerRoleSchema.safeParse(req.body);
  if (!result.success) {
    throw erreurHttp(400, result.error.issues[0].message);
  }

  await changerRole(id, req.user, result.data.role);
  res.redirect("/admin");
});

router.post("/:id/supprimer", async (req, res) => {
  const id = lireId(req.params.id, "Utilisateur introuvable");

  await supprimerUtilisateur(id, req.user);
  res.redirect("/admin");
});

export default router;
