
export function notFoundHandler(req, res, next) {
    console.warn(`PAGE NOT FOUND: ${req.method} ${req.path}`);

    return res.status(404).render("errors/404", {
        user: req.session?.user || null
    });
}

export function errorHandler(error, req, res, next) {
    console.error("APPLICATION ERROR:", {
        method: req.method,
        path: req.path,
        message: error.message
    });

    if (res.headersSent) {
        return next(error);
    }

    return res.status(500).render("errors/500", {
        user: req.session?.user || null
    });
}
