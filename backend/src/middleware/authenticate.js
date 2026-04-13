const { verifyAccessToken } = require("../utils/jwt");

/**
 * Middleware que protege rutas privadas.
 * Extrae el Bearer token del header Authorization, lo verifica
 * y adjunta el payload decodificado en req.user.
 *
 * Uso: router.get("/protected", authenticate, handler)
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = verifyAccessToken(token);
    req.user = decoded; // { id, email, name, iat, exp }
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Token expirado", code: "TOKEN_EXPIRED" });
    }
    return res.status(401).json({ error: "Token inválido" });
  }
};

module.exports = { authenticate };
