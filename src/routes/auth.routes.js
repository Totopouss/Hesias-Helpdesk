import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import jwt from "jsonwebtoken";

const router = Router();

router.get("/register", (req, res) => {
  res.render("register");
});


router.post("/register", async (req, res) => {
  const email = req.body.email;
  const motdepasse = req.body.password;
  const passwordhash = await bcrypt.hash(motdepasse, 10);

  await prisma.user.create({
    data: { email: email, passwordHash: passwordhash },
  });

  res.redirect("/");
});

router.get("/login", (req,res) => {
    res.render("login", { erreur: null });
});

router.post("/login", async (req, res) => {
    const email = req.body.email;
    const motdepasse = req.body.password;
    
    const user = await prisma.user.findUnique({where: { email: email }});
    if (!user) {
        return res.status(401).render("login", { erreur: "Email ou mot de passe incorrect"});
    }

    const ok = await bcrypt.compare(motdepasse, user.passwordHash);

    if (!ok) {
        return res.status(401).render("login", { erreur: "Email ou mot de passe incorrect"})
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "1d" });

    res.cookie("token", token, {httponly:true });
    res.redirect("/");
})


export default router;