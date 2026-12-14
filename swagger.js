const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Node Homework Task API",
      version: "1.0.0",
      description:
        "Task management API built for Code the Dream Node. Log on first so the browser stores the JWT cookie. Write requests also need the X-CSRF-TOKEN header returned at logon.",
    },
    servers: [{ url: "/" }],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "jwt",
        },
      },
      parameters: {
        csrfToken: {
          name: "X-CSRF-TOKEN",
          in: "header",
          required: true,
          description: "CSRF token returned by register or logon.",
          schema: { type: "string" },
        },
      },
      schemas: {
        Task: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            title: { type: "string", example: "Buy groceries" },
            isCompleted: { type: "boolean", example: false },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
              example: "medium",
            },
            createdAt: { type: "string", format: "date-time" },
          },
        },
        TaskInput: {
          type: "object",
          required: ["title"],
          properties: {
            title: { type: "string", maxLength: 255, example: "Buy groceries" },
            isCompleted: { type: "boolean", default: false },
            priority: {
              type: "string",
              enum: ["low", "medium", "high"],
              default: "medium",
            },
          },
        },
        RegisterInput: {
          type: "object",
          required: ["name", "email", "password", "recaptchaToken"],
          properties: {
            name: { type: "string", example: "Kacie Dearman" },
            email: { type: "string", format: "email", example: "kacie@example.com" },
            password: {
              type: "string",
              format: "password",
              description:
                "At least 8 characters with upper and lower case letters, a number, and a special character.",
            },
            recaptchaToken: {
              type: "string",
              description: "Token from the reCAPTCHA checkbox on the front end.",
            },
          },
        },
        LogonInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", format: "password" },
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string", format: "email" },
            user: {
              type: "object",
              properties: {
                name: { type: "string" },
                email: { type: "string", format: "email" },
              },
            },
            csrfToken: {
              type: "string",
              description: "Send this back as the X-CSRF-TOKEN header on write requests.",
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            message: { type: "string" },
            error: { type: "string" },
          },
        },
      },
    },
  },
  apis: ["./routes/userRoutes.js", "./routes/taskRoutes.js"],
};

module.exports = swaggerJsdoc(options);
