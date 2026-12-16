import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { erreurHttp } from "../lib/httpError.js";

export async function loadUser(req, res, next) {
  req.user = null;
  res.locals.user = null;

  const token = req.cookies.token;
  if (!token) {
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: { id: true, email: true, role: true },
    });
    req.user = user;
    res.locals.user = user;
  } catch {
    req.user = null;
  }

  next();
}

export function requireAuthApi(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Authentification requise" });
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect("/login");
  }
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(erreurHttp(403, "Accès interdit"));
    }
    next();
  };
}
