import express from "express";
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
  getFoodById,
} from "../controllers/controller.js";

const router = express.Router();

router.get("/food", getFood);
router.get("/food/:id", getFoodById);
router.get("/categorias", getCategorias);

router.post("/mesas", criarMesa);
router.get("/mesas", listarMesas);
router.put("/mesas/:id", atualizarMesa);
router.delete("/mesas/:id", deletarMesa);

router.post("/pedidos", criarPedido);
router.get("/pedidos/:mesaId", listarPedidos);
router.put("/pedidos/:id", atualizarPedido);
router.delete("/pedidos/:id", deletarPedido);
router.post("/pedidos/fechar", fecharConta);

export default router;
