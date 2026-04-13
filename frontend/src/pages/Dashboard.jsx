import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@700;800&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #080b0f; --bg2: #0d1117; --bg3: #161b22;
    --border: #21262d; --border2: #30363d;
    --green: #00ff88; --green-dim: rgba(0,255,136,0.1);
    --text: #e6edf3; --text-dim: #7d8590; --text-muted: #484f58;
    --mono: 'Space Mono', monospace; --display: 'Syne', sans-serif;
  }
  body { background: var(--bg); color: var(--text); font-family: var(--mono); }

  .dashboard { min-height: 100vh; display: flex; flex-direction: column; }
  .dash-header {
    padding: 20px 40px; border-bottom: 1px solid var(--border);
    display: flex; align-items: center; justify-content: space-between;
    background: var(--bg2);
  }
  .dash-logo { font-family: var(--display); font-size: 18px; font-weight: 800; }
  .dash-logo span { color: var(--green); }
  .dash-user { font-size: 12px; color: var(--text-muted); display: flex; align-items: center; gap: 16px; }
  .dash-user strong { color: var(--text); }
  .btn-logout {
    padding: 8px 18px; background: transparent;
    border: 1px solid var(--border2); color: var(--text-dim);
    font-family: var(--mono); font-size: 11px; cursor: pointer;
    transition: all 0.2s; letter-spacing: 0.06em;
  }
  .btn-logout:hover { border-color: #f85149; color: #f85149; }

  .dash-main { flex: 1; max-width: 900px; margin: 0 auto; padding: 60px 24px; width: 100%; }
  .dash-greeting {
    font-family: var(--display); font-size: clamp(28px, 5vw, 42px);
    font-weight: 800; margin-bottom: 8px;
  }
  .dash-greeting span { color: var(--green); }
  .dash-sub { font-size: 13px; color: var(--text-muted); margin-bottom: 48px; }

  .dash-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 40px; }
  .dash-card {
    background: var(--bg2); border: 1px solid var(--border); padding: 24px;
    position: relative;
  }
  .dash-card::before {
    content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
    background: linear-gradient(90deg, var(--green), transparent);
  }
  .dash-card-label { font-size: 11px; color: var(--text-muted); letter-spacing: 0.1em; margin-bottom: 12px; }
  .dash-card-value { font-family: var(--display); font-size: 28px; font-weight: 800; color: var(--green); }
  .dash-card-desc { font-size: 11px; color: var(--text-muted); margin-top: 6px; }

  .dash-box {
    background: var(--bg2); border: 1px solid var(--border); padding: 28px;
    margin-bottom: 20px;
  }
  .dash-box-title { font-size: 13px; color: var(--text); margin-bottom: 20px; letter-spacing: 0.06em; }
  .token-display {
    background: var(--bg3); border: 1px solid var(--border); padding: 16px;
    font-size: 11px; color: var(--green); word-break: break-all; line-height: 1.8;
  }
  .endpoint-list { display: flex; flex-direction: column; gap: 12px; }
  .endpoint {
    display: flex; align-items: center; gap: 16px; padding: 12px 16px;
    background: var(--bg3); border: 1px solid var(--border);
  }
  .method {
    font-size: 10px; font-weight: 700; letter-spacing: 0.08em;
    padding: 3px 8px; min-width: 46px; text-align: center;
  }
  .method.post { background: rgba(63,185,80,0.15); color: #3fb950; border: 1px solid rgba(63,185,80,0.3); }
  .method.get { background: rgba(88,166,255,0.15); color: #58a6ff; border: 1px solid rgba(88,166,255,0.3); }
  .endpoint-path { font-size: 12px; color: var(--text); }
  .endpoint-desc { font-size: 11px; color: var(--text-muted); margin-left: auto; }

  @media (max-width: 700px) {
    .dash-header { padding: 16px 20px; }
    .dash-grid { grid-template-columns: 1fr; }
    .endpoint-desc { display: none; }
  }
`;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const token = localStorage.getItem("accessToken");

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const endpoints = [
    { method: "POST", path: "/auth/register", desc: "Crear cuenta nueva" },
    { method: "POST", path: "/auth/login", desc: "Iniciar sesión" },
    { method: "POST", path: "/auth/refresh", desc: "Renovar access token" },
    { method: "POST", path: "/auth/logout", desc: "Cerrar sesión" },
    { method: "GET", path: "/auth/me", desc: "Datos del usuario (protegido)" },
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="dashboard">
        <header className="dash-header">
          <div className="dash-logo"><span>&lt;</span>AuthKit<span>/&gt;</span></div>
          <div className="dash-user">
            <span>conectado como <strong>{user?.email}</strong></span>
            <button className="btn-logout" onClick={handleLogout}>logout →</button>
          </div>
        </header>

        <main className="dash-main">
          <h1 className="dash-greeting">
            Hola, <span>{user?.name?.split(" ")[0]}</span>.
          </h1>
          <p className="dash-sub">
            // ruta protegida — solo accesible con JWT válido
          </p>

          <div className="dash-grid">
            <div className="dash-card">
              <div className="dash-card-label">// access token</div>
              <div className="dash-card-value">15m</div>
              <div className="dash-card-desc">tiempo de expiración</div>
            </div>
            <div className="dash-card">
              <div className="dash-card-label">// refresh token</div>
              <div className="dash-card-value">7d</div>
              <div className="dash-card-desc">rotación automática</div>
            </div>
            <div className="dash-card">
              <div className="dash-card-label">// seguridad</div>
              <div className="dash-card-value">bcrypt</div>
              <div className="dash-card-desc">salt rounds: 12</div>
            </div>
          </div>

          <div className="dash-box">
            <div className="dash-box-title">// tu access token actual</div>
            <div className="token-display">
              {token ? `${token.slice(0, 60)}...` : "no token"}
            </div>
          </div>

          <div className="dash-box">
            <div className="dash-box-title">// endpoints disponibles</div>
            <div className="endpoint-list">
              {endpoints.map((e) => (
                <div className="endpoint" key={e.path}>
                  <span className={`method ${e.method.toLowerCase()}`}>{e.method}</span>
                  <span className="endpoint-path">{e.path}</span>
                  <span className="endpoint-desc">{e.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
