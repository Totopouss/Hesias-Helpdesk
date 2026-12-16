import rateLimit from "express-rate-limit";

function creerLimiter(vue, limite, ignorerSucces) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: limite,
    skipSuccessfulRequests: ignorerSucces,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      res.status(429).render(vue, {
        erreur: "Trop de tentatives, réessayez dans quelques minutes",
      });
    },
  });
}

export const loginLimiter = creerLimiter("login", 10, true);
export const registerLimiter = creerLimiter("register", 10, false);
