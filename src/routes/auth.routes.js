import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { registerSchema, loginSchema } from "../schemas/auth.schema.js";
import { loginLimiter, registerLimiter } from "../middleware/rateLimit.js";

const router = Router();

router.get("/register", (req, res) => {
  res.render("register", { erreur: null });
});

router.post("/register", registerLimiter, async (req, res) => {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).render("register", { erreur: result.error.issues[0].message });
  }

  const { email, password } = result.data;
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    await prisma.user.create({
      data: { email, passwordHash },
    });
  } catch (err) {
    if (err.code === "P2002") {
      return res.status(409).render("register", { erreur: "Cet email est déjà utilisé" });
    }
    throw err;
  }

  res.redirect("/");
});

router.get("/login", (req, res) => {
  res.render("login", { erreur: null });
});

router.post("/login", loginLimiter, async (req, res) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).render("login", { erreur: result.error.issues[0].message });
  }

  const { email, password } = result.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).render("login", { erreur: "Email ou mot de passe incorrect" });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).render("login", { erreur: "Email ou mot de passe incorrect" });
  }

  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });

  res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
  res.redirect("/");
});

router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/login");
});

export default router;
