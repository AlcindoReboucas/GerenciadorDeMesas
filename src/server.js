import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import "./config/env.js";
import restaurantRoutes from "./routes/restaurantRoutes.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;
const publicDir = path.resolve(__dirname, "../public");

app.use(cors());
app.use(express.json());
app.use(express.static(publicDir));
app.use(restaurantRoutes);

app.get("/", (_request, response) => {
  response.sendFile(path.join(publicDir, "index.html"));
});

const server = app.listen(PORT, () => {
  console.log(`🚀 SERVERON!! CUIDA! http://localhost:${PORT}`);
});

export { app, server };
