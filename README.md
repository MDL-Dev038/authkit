# AuthKit 🔐

> Fullstack authentication boilerplate — JWT access tokens + refresh token rotation con Node.js, Express, Supabase y React.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat-square&logo=express&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![License](https://img.shields.io/badge/license-MIT-blue?style=flat-square)

---

## ¿Qué incluye?

### Backend (Node.js + Express + Supabase)
- ✅ Registro y login con hash de contraseña (`bcrypt`, salt rounds 12)
- ✅ **JWT access token** de corta duración (15 min)
- ✅ **Refresh token rotation** — el token se invalida y rota en cada uso
- ✅ Detección de **token comprometido** — invalida toda la sesión si se detecta reuso
- ✅ Refresh token como **cookie HttpOnly** (protegido contra XSS)
- ✅ Middleware `authenticate` reutilizable para proteger rutas
- ✅ **Swagger UI** en `/docs`
- ✅ Health check en `/health`

### Frontend (React + Vite)
- ✅ Contexto global de autenticación con `useAuth` hook
- ✅ **Axios interceptors** — renueva el access token automáticamente al expirar
- ✅ Cola de requests pendientes durante el refresh (sin requests duplicados)
- ✅ `PrivateRoute` para proteger páginas
- ✅ Restauración de sesión al recargar la página
- ✅ Páginas de Login, Register y Dashboard

---

## Arquitectura de seguridad

```
┌─────────────┐     Login/Register      ┌──────────────────┐
│   Frontend  │ ──────────────────────► │  Backend API     │
│  (React)    │ ◄────────────────────── │  (Express)       │
│             │   accessToken (15min)   │                  │
│             │   refreshToken (cookie) │                  │
└─────────────┘                         └────────┬─────────┘
       │                                         │
       │  Bearer accessToken                     │ service_role_key
       │  en cada request                        ▼
       │                                ┌──────────────────┐
       │                                │    Supabase      │
       └──────────────────────────────► │  (PostgreSQL)    │
                                        │  users           │
                                        │  refresh_tokens  │
                                        └──────────────────┘
```

**Refresh Token Rotation:** cada vez que se usa un refresh token, se invalida y se emite uno nuevo. Si el sistema detecta que un refresh token ya usado intenta usarse de nuevo (posible robo), invalida **todos** los tokens del usuario.

---

## Estructura del proyecto

```
authkit/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── supabase.js       # cliente Supabase
│   │   │   └── swagger.js        # configuración Swagger
│   │   ├── controllers/
│   │   │   └── auth.controller.js # register, login, refresh, logout, me
│   │   ├── middleware/
│   │   │   └── authenticate.js   # middleware JWT reutilizable
│   │   ├── routes/
│   │   │   └── auth.routes.js    # rutas + JSDoc Swagger
│   │   ├── utils/
│   │   │   └── jwt.js            # helpers para generar/verificar tokens
│   │   └── index.js              # entry point
│   ├── schema.sql                # schema para Supabase
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.jsx   # estado global + hooks
    │   ├── services/
    │   │   └── api.js            # axios + interceptors
    │   ├── components/
    │   │   └── PrivateRoute.jsx
    │   ├── pages/
    │   │   ├── AuthPages.jsx     # Login + Register
    │   │   └── Dashboard.jsx     # ruta protegida demo
    │   ├── App.jsx
    │   └── main.jsx
    ├── .env.example
    └── package.json
```

---

## Inicio rápido

### 1. Clonar el repositorio

```bash
git clone https://github.com/maxdeluna/authkit.git
cd authkit
```

### 2. Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Ve a **SQL Editor** y ejecuta el contenido de `backend/schema.sql`
3. Copia tu **Project URL** y **service_role key** desde *Project Settings → API*

### 3. Configurar el backend

```bash
cd backend
cp .env.example .env
# Edita .env con tus credenciales de Supabase y tus JWT secrets
npm install
npm run dev
```

El servidor corre en `http://localhost:4000`  
Swagger UI disponible en `http://localhost:4000/docs`

### 4. Configurar el frontend

```bash
cd ../frontend
cp .env.example .env
# VITE_API_URL=http://localhost:4000
npm install
npm run dev
```

El frontend corre en `http://localhost:5173`

---

## API Reference

| Método | Endpoint | Auth | Descripción |
|--------|----------|------|-------------|
| `POST` | `/auth/register` | — | Registrar nuevo usuario |
| `POST` | `/auth/login` | — | Iniciar sesión |
| `POST` | `/auth/refresh` | cookie | Rotar refresh token |
| `POST` | `/auth/logout` | cookie | Cerrar sesión |
| `GET` | `/auth/me` | Bearer | Datos del usuario |
| `GET` | `/health` | — | Health check |
| `GET` | `/docs` | — | Swagger UI |

---

## Variables de entorno

### Backend `.env`

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

JWT_ACCESS_SECRET=min-32-chars-secret
JWT_REFRESH_SECRET=different-min-32-chars-secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:4000
```

---

## Licencia

MIT © [Max De Luna](https://github.com/maxdeluna)
