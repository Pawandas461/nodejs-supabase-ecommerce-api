import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "Node JS Supabase E-commerce API",
    description: "Auto-generated Swagger documentation for Node.js + Supabase E-commerce project",
  },
  host: "localhost:3000",
  schemes: ["http"],
  basePath: "/api",
  tags: [
    {
      name: "Authentication",
      description: "Endpoints related to Authentication",
    },
    {
      name: "Users",
      description: "Endpoints related to user management",
    },
    {
      name: "Products",
      description: "Endpoints for managing products",
    },
  ],
};

const outputFile = "./swagger-output.json"; // generated file
const routes = ["./app.ts", "./routes/*.routes.ts"]; // path to your main router(s)

swaggerAutogen()(outputFile, routes, doc);