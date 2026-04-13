const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");

/**
 * Genera un access token de corta duración (15m por defecto)
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
  });
};

/**
 * Genera un refresh token de larga duración (7d por defecto)
 * Incluye un jti (JWT ID) único para poder invalidarlo individualmente
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(
    { ...payload, jti: uuidv4() },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
  );
};

/**
 * Verifica y decodifica un access token
 */
const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
};

/**
 * Verifica y decodifica un refresh token
 */
const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
