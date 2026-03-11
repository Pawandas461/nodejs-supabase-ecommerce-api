import { createServer } from "http";
import app from "./app";
import dotenv from 'dotenv';

dotenv.config()

const port = process.env.PORT

async function start_server() {
  const server = createServer(app);

  server.listen(port, () => {
    console.log(`node-Ecommerce-app running on http://localhost:${port}`);
  });
}

start_server();