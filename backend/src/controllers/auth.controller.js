const bcrypt = require("bcryptjs");
const supabase = require("../config/supabase");
const {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} = require("../utils/jwt");

// ─── Helpers ────────────────────────────────────────────────

/**
 * Envía el refresh token como cookie HttpOnly segura
 * (no accesible desde JS del cliente → protege contra XSS)
 */
const setRefreshCookie = (res, token) => {
  res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 días en ms
  });
};

// ─── Controllers ────────────────────────────────────────────

/**
 * POST /auth/register
 * Crea un nuevo usuario. Hashea la contraseña antes de guardar.
 */
const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: "Todos los campos son requeridos" });
  }

  if (password.length < 8) {
    return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres" });
  }

  try {
    // Verificar si el email ya existe
    const { data: existing } = await supabase
      .from("users")
      .select("id")
      .eq("email", email)
      .single();

    if (existing) {
      return res.status(409).json({ error: "El email ya está registrado" });
    }

    // Hashear contraseña con bcrypt (salt rounds: 12)
    const passwordHash = await bcrypt.hash(password, 12);

    // Insertar usuario
    const { data: user, error } = await supabase
      .from("users")
      .insert({ name, email, password_hash: passwordHash })
      .select("id, name, email, created_at")
      .single();

    if (error) throw error;

    // Generar tokens
    const tokenPayload = { id: user.id, email: user.email, name: user.name };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Guardar refresh token hasheado en DB (para invalidación)
    const refreshHash = await bcrypt.hash(refreshToken, 8);
    await supabase.from("refresh_tokens").insert({
      user_id: user.id,
      token_hash: refreshHash,
    });

    setRefreshCookie(res, refreshToken);

    return res.status(201).json({
      accessToken,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("[register]", err);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};

/**
 * POST /auth/login
 * Verifica credenciales y devuelve access + refresh token.
 */
const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email y contraseña requeridos" });
  }

  try {
    const { data: user, error } = await supabase
      .from("users")
      .select("id, name, email, password_hash")
      .eq("email", email)
      .single();

    // Mensaje genérico para no revelar si el email existe
    if (error || !user) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const tokenPayload = { id: user.id, email: user.email, name: user.name };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    // Guardar refresh token hasheado
    const refreshHash = await bcrypt.hash(refreshToken, 8);
    await supabase.from("refresh_tokens").insert({
      user_id: user.id,
      token_hash: refreshHash,
    });

    setRefreshCookie(res, refreshToken);

    return res.json({
      accessToken,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("[login]", err);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};

/**
 * POST /auth/refresh
 * Rota el refresh token: invalida el anterior y emite uno nuevo.
 * Implementa Refresh Token Rotation para mayor seguridad.
 */
const refresh = async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (!token) {
    return res.status(401).json({ error: "Refresh token no encontrado" });
  }

  try {
    const decoded = verifyRefreshToken(token);

    // Buscar tokens activos del usuario
    const { data: storedTokens } = await supabase
      .from("refresh_tokens")
      .select("id, token_hash")
      .eq("user_id", decoded.id);

    if (!storedTokens || storedTokens.length === 0) {
      return res.status(401).json({ error: "Sesión inválida" });
    }

    // Verificar que el token coincide con alguno guardado
    let matchedToken = null;
    for (const stored of storedTokens) {
      const match = await bcrypt.compare(token, stored.token_hash);
      if (match) { matchedToken = stored; break; }
    }

    if (!matchedToken) {
      // Posible robo de token — invalidar todos los del usuario
      await supabase.from("refresh_tokens").delete().eq("user_id", decoded.id);
      return res.status(401).json({ error: "Token comprometido. Inicia sesión de nuevo." });
    }

    // Obtener datos actualizados del usuario
    const { data: user } = await supabase
      .from("users")
      .select("id, name, email")
      .eq("id", decoded.id)
      .single();

    // Rotar: eliminar token viejo, generar nuevo par
    await supabase.from("refresh_tokens").delete().eq("id", matchedToken.id);

    const tokenPayload = { id: user.id, email: user.email, name: user.name };
    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    const newHash = await bcrypt.hash(newRefreshToken, 8);
    await supabase.from("refresh_tokens").insert({
      user_id: user.id,
      token_hash: newHash,
    });

    setRefreshCookie(res, newRefreshToken);

    return res.json({ accessToken: newAccessToken });
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res.status(401).json({ error: "Sesión expirada. Inicia sesión de nuevo." });
    }
    console.error("[refresh]", err);
    return res.status(401).json({ error: "Token inválido" });
  }
};

/**
 * POST /auth/logout
 * Invalida el refresh token actual eliminándolo de la DB.
 */
const logout = async (req, res) => {
  const token = req.cookies?.refreshToken;

  if (token) {
    try {
      const decoded = verifyRefreshToken(token);
      const { data: storedTokens } = await supabase
        .from("refresh_tokens")
        .select("id, token_hash")
        .eq("user_id", decoded.id);

      for (const stored of storedTokens || []) {
        const match = await bcrypt.compare(token, stored.token_hash);
        if (match) {
          await supabase.from("refresh_tokens").delete().eq("id", stored.id);
          break;
        }
      }
    } catch (_) {
      // Token ya expirado o inválido — continuar con logout de todas formas
    }
  }

  res.clearCookie("refreshToken");
  return res.json({ message: "Sesión cerrada correctamente" });
};

/**
 * GET /auth/me
 * Ruta protegida de ejemplo. Devuelve los datos del usuario autenticado.
 */
const me = async (req, res) => {
  try {
    const { data: user, error } = await supabase
      .from("users")
      .select("id, name, email, created_at")
      .eq("id", req.user.id)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    return res.json({ user });
  } catch (err) {
    console.error("[me]", err);
    return res.status(500).json({ error: "Error interno del servidor" });
  }
};

module.exports = { register, login, refresh, logout, me };
