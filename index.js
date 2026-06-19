import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { 
    criarMesa,
    listarMesas,
    atualizarMesa,
    deletarMesa,
    criarPedido,
    listarPedidos,
    atualizarPedido,
    deletarPedido,
    fecharConta,
    getCategorias,
    getFood,
    getFoodById
} from "./controller.js";

// Carrega as variáveis do arquivo .env
dotenv.config();

const server = express();
const PORT = process.env.PORT || 8080; // Usa a porta do .env ou 8080 como fallback

server.use(cors());
server.use(express.json());

// ===== ROTAS =====
server.get("/food", getFood);
server.get("/food/:id", getFoodById);
server.get("/categorias", getCategorias);

server.post("/mesas", criarMesa);
server.get("/mesas", listarMesas);
server.put("/mesas/:id", atualizarMesa);
server.delete("/mesas/:id", deletarMesa);

server.post("/pedidos", criarPedido);
server.get("/pedidos/:mesaId", listarPedidos);
server.put("/pedidos/:id", atualizarPedido);
server.delete("/pedidos/:id", deletarPedido);
server.post("/pedidos/fechar", fecharConta);

server.listen(PORT, () => console.log(`🚀 SERVERON!! CUIDA! http://localhost:${PORT}`));



