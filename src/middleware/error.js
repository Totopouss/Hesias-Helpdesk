import { Prisma } from "../../generated/prisma/client.ts";

const ERREURS_PRISMA = {
    P2002: { status: 409, message: "Cette valeur existe déjà" },
    P2003: { status: 409, message: "Opération impossible : un élément lié est manquant" },
    P2025: { status: 404, message: "Élément introuvable" },
};

export function notFound(req, res, next) {
    const err = new Error ("Page introuvable");
    err.status = 404;
    next(err);
}

export function errorHandler(err, req, res, next) {
    let status = err.status || 500;
    let message = status === 500 ? "Erreur interne du serveur" : err.message;

    if (err.type === "entity.parse.failed") {
        message = "JSON invalide";
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError && ERREURS_PRISMA[err.code]) {
        ({ status, message } = ERREURS_PRISMA[err.code]);
    }

    if (status === 500) console.error(err);

    if (req.originalUrl.startsWith("/api")) {
        return res.status(status).json({ error: message });
    }

    res.status(status).render("error", { status, message });
}
