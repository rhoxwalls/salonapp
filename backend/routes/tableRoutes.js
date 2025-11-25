import express from "express";
import { verifyToken, isMozo, isAdmin } from "../middleware/authMiddleware.js";
import { ensureTableOwner } from "../middleware/tableAccess.js";
import { openTable, getTables } from "../controllers/tableControllers.js";
import { addItem, removeItem, closeOrder, getOpenOrderByTable, searchProducts, listInvoices } from "../controllers/OrderController.js";

const router = express.Router();

// Listado de mesas (admin o mozos)
router.get("/", verifyToken, getTables);

// Buscador/sugerencias de productos
router.get("/products/search", verifyToken, isMozo, searchProducts);

// Boletas para admin
router.get("/invoices", verifyToken, isAdmin, listInvoices);

// Abrir mesa (mozo)
router.post("/tablesId/open", verifyToken, isMozo, ensureTableOwner, openTable);

// Orden actual de la mesa
router.get("/tablesId/order", verifyToken, isMozo, ensureTableOwner, getOpenOrderByTable);

// Agregar ítem
router.post("/tablesId/items", verifyToken, isMozo, ensureTableOwner, addItem);

// Quitar ítem por índice
router.delete("/tablesId/items/:itemIndex", verifyToken, isMozo, ensureTableOwner, removeItem);

// Cerrar venta (descuenta stock)
router.post("/tables/:id/close", verifyToken, isMozo, ensureTableOwner, closeOrder);


export default router;