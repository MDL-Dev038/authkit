const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "AuthKit API",
      version: "1.0.0",
      description:
        "Fullstack authentication boilerplate — JWT access tokens + refresh tokens con Supabase.",
      contact: { name: "Max De Luna", email: "max@deluna.dev" },
    },
    servers: [{ url: "http://localhost:4000", description: "Development" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        RegisterBody: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", example: "Max De Luna" },
            email: { type: "string", example: "max@deluna.dev" },
            password: { type: "string", minLength: 8, example: "SecurePass123!" },
          },
        },
        LoginBody: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "max@deluna.dev" },
            password: { type: "string", example: "SecurePass123!" },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            accessToken: { type: "string" },
            user: {
              type: "object",
              properties: {
                id: { type: "string" },
                name: { type: "string" },
                email: { type: "string" },
              },
            },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            error: { type: "string" },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.js"],
};

module.exports = swaggerJsdoc(options);
