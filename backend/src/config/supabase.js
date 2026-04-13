const { createClient } = require("@supabase/supabase-js");

// Usamos la service role key para operaciones seguras del servidor
// NUNCA expongas esta key en el frontend
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

module.exports = supabase;
