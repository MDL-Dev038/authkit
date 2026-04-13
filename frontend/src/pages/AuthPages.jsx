import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080b0f; --bg2: #0d1117; --border: #21262d;
    --green: #00ff88; --green-dim: rgba(0,255,136,0.1);
    --text: #e6edf3; --text-dim: #7d8590; --text-muted: #484f58;
    --mono: 'Space Mono', monospace; --display: 'Syne', sans-serif;
  }
  body { background: var(--bg); color: var(--text); font-family: var(--mono); }

  .auth-page {
    min-height: 100vh; display: flex;
    align-items: center; justify-content: center;
    padding: 24px;
  }
  .auth-card {
    width: 100%; max-width: 420px;
    background: var(--bg2); border: 1px solid var(--border);
    padding: 40px; position: relative;
  }
  .auth-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 2px;
    background: linear-gradient(90deg, var(--green), transparent);
  }
  .auth-logo {
    font-family: var(--display); font-size: 22px; font-weight: 800;
    margin-bottom: 8px;
  }
  .auth-logo span { color: var(--green); }
  .auth-subtitle { font-size: 12px; color: var(--text-muted); margin-bottom: 32px; letter-spacing: 0.06em; }
  .form-group { margin-bottom: 20px; }
  .form-label { display: block; font-size: 11px; color: var(--text-muted); letter-spacing: 0.1em; margin-bottom: 8px; }
  .form-input {
    width: 100%; background: var(--bg); border: 1px solid var(--border);
    padding: 12px 14px; font-family: var(--mono); font-size: 13px;
    color: var(--text); outline: none; transition: border-color 0.2s;
  }
  .form-input:focus { border-color: var(--green); }
  .form-input::placeholder { color: var(--text-muted); }
  .btn-submit {
    width: 100%; padding: 14px; background: var(--green); color: #080b0f;
    font-family: var(--mono); font-size: 13px; font-weight: 700;
    letter-spacing: 0.08em; border: none; cursor: pointer;
    transition: filter 0.2s; margin-top: 4px;
  }
  .btn-submit:hover:not(:disabled) { filter: brightness(1.1); }
  .btn-submit:disabled { opacity: 0.6; cursor: not-allowed; }
  .auth-error {
    padding: 12px 14px; background: rgba(248,81,73,0.1);
    border: 1px solid rgba(248,81,73,0.3); color: #f85149;
    font-size: 12px; margin-bottom: 20px; line-height: 1.6;
  }
  .auth-switch {
    margin-top: 24px; text-align: center; font-size: 12px; color: var(--text-muted);
  }
  .auth-switch a { color: var(--green); text-decoration: none; }
  .auth-switch a:hover { text-decoration: underline; }
  .divider { height: 1px; background: var(--border); margin: 24px 0; }
`;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo"><span>&lt;</span>AuthKit<span>/&gt;</span></div>
          <div className="auth-subtitle">// inicia sesión en tu cuenta</div>

          {error && <div className="auth-error">✗ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">email</label>
              <input className="form-input" type="email" placeholder="tu@email.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">contraseña</label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button className="btn-submit" type="submit" disabled={loading}>
              {loading ? "iniciando sesión..." : "iniciar sesión →"}
            </button>
          </form>

          <div className="auth-switch">
            ¿No tienes cuenta? <Link to="/register">regístrate</Link>
          </div>
        </div>
      </div>
    </>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Error al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{styles}</style>
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo"><span>&lt;</span>AuthKit<span>/&gt;</span></div>
          <div className="auth-subtitle">// crea tu cuenta</div>

          {error && <div className="auth-error">✗ {error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">nombre</label>
              <input className="form-input" type="text" placeholder="Tu nombre"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">email</label>
              <input className="form-input" type="email" placeholder="tu@email.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label className="form-label">contraseña <span style={{color:"var(--text-muted)"}}>// mínimo 8 caracteres</span></label>
              <input className="form-input" type="password" placeholder="••••••••"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
            </div>
            <button className="btn-submit" type="submit" disabled={loading}>
              {loading ? "creando cuenta..." : "crear cuenta →"}
            </button>
          </form>

          <div className="auth-switch">
            ¿Ya tienes cuenta? <Link to="/login">inicia sesión</Link>
          </div>
        </div>
      </div>
    </>
  );
}
