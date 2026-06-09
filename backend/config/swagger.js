const swaggerJsdoc = require("swagger-jsdoc");

const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "EasySalon API",
      version: "1.0.0",
      description: "Production-ready REST API for EasySalon queue management.",
    },
    servers: [
      {
        url: serverUrl,
        description: "Current server",
      },
    ],
    tags: [
      { name: "Health", description: "Health and status endpoints" },
      { name: "Auth", description: "Owner authentication endpoints" },
      { name: "Salons", description: "Salon profile management" },
      { name: "Services", description: "Salon services management" },
      { name: "Queues", description: "Queue lifecycle management" },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        ApiMessage: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Request completed successfully." },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string", example: "Validation failed." },
            error: {
              oneOf: [
                { type: "string" },
                { type: "array", items: { type: "string" } },
                { type: "object", additionalProperties: true },
              ],
            },
            errors: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
        User: {
          type: "object",
          properties: {
            id: { type: "string", example: "68468cd4e1be5a2fccf7d001" },
            name: { type: "string", example: "Jacob" },
            email: { type: "string", example: "jacob@example.com" },
            role: { type: "string", example: "OWNER" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Salon: {
          type: "object",
          properties: {
            _id: { type: "string", example: "68468cd4e1be5a2fccf7d010" },
            ownerId: { type: "string", example: "68468cd4e1be5a2fccf7d001" },
            salonName: { type: "string", example: "EasySalon Downtown" },
            phone: { type: "string", example: "+91 9999999999" },
            address: { type: "string", example: "MG Road, Bengaluru" },
            status: {
              type: "string",
              enum: ["OPEN", "CLOSED", "BUSY"],
              example: "OPEN",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Service: {
          type: "object",
          properties: {
            _id: { type: "string", example: "68468cd4e1be5a2fccf7d020" },
            salonId: { type: "string", example: "68468cd4e1be5a2fccf7d010" },
            name: { type: "string", example: "Haircut" },
            price: { type: "number", example: 399 },
            duration: { type: "number", example: 30 },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        Queue: {
          type: "object",
          properties: {
            _id: { type: "string", example: "68468cd4e1be5a2fccf7d030" },
            salonId: { type: "string", example: "68468cd4e1be5a2fccf7d010" },
            tokenNumber: { type: "number", example: 7 },
            customerName: { type: "string", example: "Aman" },
            status: {
              type: "string",
              enum: ["WAITING", "IN_PROGRESS", "COMPLETED"],
              example: "WAITING",
            },
            startedAt: {
              oneOf: [
                { type: "string", format: "date-time" },
                { type: "null" },
              ],
            },
            completedAt: {
              oneOf: [
                { type: "string", format: "date-time" },
                { type: "null" },
              ],
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        AuthRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", example: "jacob@example.com" },
            password: { type: "string", example: "password123" },
          },
        },
        RegisterRequest: {
          allOf: [
            { $ref: "#/components/schemas/AuthRequest" },
            {
              type: "object",
              required: ["name"],
              properties: {
                name: { type: "string", example: "Jacob" },
              },
            },
          ],
        },
        AuthResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string", example: "Login successful." },
            data: {
              type: "object",
              properties: {
                user: { $ref: "#/components/schemas/User" },
                token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
              },
            },
          },
        },
        CreateSalonRequest: {
          type: "object",
          required: ["salonName", "phone", "address"],
          properties: {
            salonName: { type: "string", example: "EasySalon Downtown" },
            phone: { type: "string", example: "+91 9999999999" },
            address: { type: "string", example: "MG Road, Bengaluru" },
            status: {
              type: "string",
              enum: ["OPEN", "CLOSED", "BUSY"],
              example: "OPEN",
            },
          },
        },
        UpdateSalonRequest: {
          type: "object",
          properties: {
            salonName: { type: "string", example: "EasySalon Indiranagar" },
            phone: { type: "string", example: "+91 8888888888" },
            address: { type: "string", example: "Indiranagar, Bengaluru" },
            status: {
              type: "string",
              enum: ["OPEN", "CLOSED", "BUSY"],
              example: "BUSY",
            },
          },
        },
        CreateServiceRequest: {
          type: "object",
          required: ["name", "price", "duration"],
          properties: {
            name: { type: "string", example: "Beard Trim" },
            price: { type: "number", example: 199 },
            duration: { type: "number", example: 20 },
          },
        },
        UpdateServiceRequest: {
          type: "object",
          properties: {
            name: { type: "string", example: "Premium Haircut" },
            price: { type: "number", example: 499 },
            duration: { type: "number", example: 45 },
          },
        },
        AddQueueRequest: {
          type: "object",
          required: ["salonId", "customerName"],
          properties: {
            salonId: { type: "string", example: "68468cd4e1be5a2fccf7d010" },
            customerName: { type: "string", example: "Aman" },
          },
        },
        QueueSummary: {
          type: "object",
          properties: {
            waitingCount: { type: "number", example: 5 },
            inProgressCount: { type: "number", example: 1 },
            completedCount: { type: "number", example: 8 },
            totalActiveCount: { type: "number", example: 6 },
          },
        },
      },
    },
    paths: {
      "/api/health": {
        get: {
          tags: ["Health"],
          summary: "Check API health",
          responses: {
            200: {
              description: "API is healthy",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean", example: true },
                      message: { type: "string", example: "EasySalon API is running." },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a salon owner",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/RegisterRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Owner registered successfully",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuthResponse" },
                },
              },
            },
            400: { description: "Validation error" },
            409: { description: "User already exists" },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login a salon owner",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthRequest" },
              },
            },
          },
          responses: {
            200: {
              description: "Login successful",
              content: {
                "application/json": {
                  schema: { $ref: "#/components/schemas/AuthResponse" },
                },
              },
            },
            401: { description: "Invalid credentials" },
          },
        },
      },
      "/api/salons": {
        post: {
          tags: ["Salons"],
          summary: "Create a salon profile",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateSalonRequest" },
              },
            },
          },
          responses: {
            201: {
              description: "Salon created",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean", example: true },
                      message: { type: "string", example: "Salon created successfully." },
                      data: {
                        type: "object",
                        properties: {
                          salon: { $ref: "#/components/schemas/Salon" },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: { description: "Unauthorized" },
            409: { description: "Salon already exists for owner" },
          },
        },
      },
      "/api/salons/me": {
        get: {
          tags: ["Salons"],
          summary: "Get current owner's salon details",
          security: [{ bearerAuth: [] }],
          responses: {
            200: {
              description: "Salon details returned",
            },
            401: { description: "Unauthorized" },
            404: { description: "Salon not found" },
          },
        },
        put: {
          tags: ["Salons"],
          summary: "Update current owner's salon profile",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateSalonRequest" },
              },
            },
          },
          responses: {
            200: { description: "Salon updated" },
            401: { description: "Unauthorized" },
            404: { description: "Salon not found" },
          },
        },
      },
      "/api/services": {
        post: {
          tags: ["Services"],
          summary: "Add a service to the current owner's salon",
          security: [{ bearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateServiceRequest" },
              },
            },
          },
          responses: {
            201: { description: "Service created" },
            401: { description: "Unauthorized" },
            404: { description: "Salon not found" },
          },
        },
        get: {
          tags: ["Services"],
          summary: "List services for the current owner's salon",
          security: [{ bearerAuth: [] }],
          responses: {
            200: { description: "Services fetched" },
            401: { description: "Unauthorized" },
          },
        },
      },
      "/api/services/{serviceId}": {
        put: {
          tags: ["Services"],
          summary: "Update a service",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "serviceId",
              required: true,
              schema: { type: "string" },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/UpdateServiceRequest" },
              },
            },
          },
          responses: {
            200: { description: "Service updated" },
            401: { description: "Unauthorized" },
            404: { description: "Service not found" },
          },
        },
        delete: {
          tags: ["Services"],
          summary: "Delete a service",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "serviceId",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Service deleted" },
            401: { description: "Unauthorized" },
            404: { description: "Service not found" },
          },
        },
      },
      "/api/queues": {
        post: {
          tags: ["Queues"],
          summary: "Add a customer to the queue",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AddQueueRequest" },
              },
            },
          },
          responses: {
            201: { description: "Customer added to queue" },
            404: { description: "Salon not found" },
          },
        },
      },
      "/api/queues/{salonId}": {
        get: {
          tags: ["Queues"],
          summary: "Get current queue for a salon",
          parameters: [
            {
              in: "path",
              name: "salonId",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: {
              description: "Queue fetched successfully",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      success: { type: "boolean", example: true },
                      message: { type: "string", example: "Queue fetched successfully." },
                      data: {
                        type: "object",
                        properties: {
                          queue: {
                            type: "array",
                            items: { $ref: "#/components/schemas/Queue" },
                          },
                          summary: { $ref: "#/components/schemas/QueueSummary" },
                        },
                      },
                    },
                  },
                },
              },
            },
            404: { description: "Salon not found" },
          },
        },
      },
      "/api/queues/{queueId}/start": {
        patch: {
          tags: ["Queues"],
          summary: "Start servicing a queued customer",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "queueId",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Service started" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
            409: { description: "Another service already in progress" },
          },
        },
      },
      "/api/queues/{queueId}/complete": {
        patch: {
          tags: ["Queues"],
          summary: "Complete an in-progress service",
          security: [{ bearerAuth: [] }],
          parameters: [
            {
              in: "path",
              name: "queueId",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "Service completed" },
            401: { description: "Unauthorized" },
            403: { description: "Forbidden" },
          },
        },
      },
    },
  },
  apis: [],
};

module.exports = swaggerJsdoc(options);
