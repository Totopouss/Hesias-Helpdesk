export function notFound(req, res, next) {
    const err = new Error ("Page introuvable");
    err.status = 404;
    next(err);
}

export function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    const message = status === 500 ? "Erreur interne du serveur" : err.message;
    res.status(status).render("error", { status, message });
}