export function notFound(req, res, next) {
    const err = new Error ("Page introuvable");
    err.status = 404;
    next(err);
}

export function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    if (status === 500) console.error(err);

    let message = status === 500 ? "Erreur interne du serveur" : err.message;
    if (err.type === "entity.parse.failed") {
        message = "JSON invalide";
    }

    if (req.originalUrl.startsWith("/api")) {
        return res.status(status).json({ error: message });
    }

    res.status(status).render("error", { status, message });
}
