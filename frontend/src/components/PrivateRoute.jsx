import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Wrapper para rutas privadas.
 * Redirige a /login si el usuario no está autenticado.
 * Muestra un loader mientras se verifica la sesión inicial.
 */
export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        minHeight: "100vh", display: "flex",
        alignItems: "center", justifyContent: "center",
        background: "#080b0f", color: "#00ff88",
        fontFamily: "monospace", fontSize: 14,
      }}>
        verificando sesión...
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}
