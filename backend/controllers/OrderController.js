import mongoose from "mongoose";
import Order from "../models/Order.js";
import Table from "../models/Table.js";
import Product from "../models/product.js";

// Sugerencias de productos

export const searchProducts = async (req, res) => {
  const q = (req.query.q || "").trim();
  if (!q) return res.json([]);

  const results = await Product
    .find({
      name: { $regex: q, $options: "i" },
    })
    .limit(10);

  res.json(
    results.map((p) => ({
      _id: p._id,
      name: p.name,
      price: p.price,
      stock: p.stock,
    }))
  );
};

// Agregar item
export const addItem = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { tableId } = req.params;
    const { productId, qty } = req.body;

    
// Convertir a número explícitamente
const qtyNum = Number(qty);

// Validar que sea un número válido y mayor que 0
if (isNaN(qtyNum) || qtyNum <= 0) {
  return res.status(400).json({ message: "Cantidad inválida" });
}

    const table = await Table.findById(tableId).session(session);
    if (!table || table.status !== "occupied")
      return res.status(400).json({ message: "Mesa no disponible" });
    
    if (String(table.waiter) !== String(req.user._id))
      return res.status(403).json({ message: "Mesa atendida por otro mozo" });

    const order = await Order.findById(table.currentOrder).session(session);

    if (!order || order.status !== "open")
      return res.status(400).json({ message: "Orden no disponible" });

    const product = await Product.findById(productId).session(session);
    if (!product)
      return res.status(404).json({ message: "Producto no existe" });
    if (product.stock <= 0)
      return res.status(400).json({ message: "Sin stock" });
    if (qtyNum < 1) return res.status(400).json({ message: "Cantidad invalida" });

    // snapshot + push

    const line = {
      product: product._id,
      name: product.name,
      unitPrice: product.price,
      qtyNum,
      subtotal: product.price * qtyNum,
    };

    order.items.push(line);
    order.total = order.items.reduce((acc, it) => acc + it.subtotal, 0);

    await order.save({ session });
    await session.commitTransaction();
    res.status(201).json(order);
  } catch (e) {
    await session.abortTransaction();
    res.status(500).json({ message: "Error agregando item" });
  } finally {
    session.endSession();
  }
};

// Qutar item (por indice o id de product dentro de la orden)

export const removeItem = async (req, res) => {
  try {
    const { tableId, itemIndex } = req.params; //itemIndex numérico
    const table = await Table.findById(tableId);
    if (!table) return res.status(404).json({ message: "Mesa no encontrada" });
    if (String(table.waiter) !== String(req.user._id))
      return res.status(403).json({ message: "Mesa atendida por otro mozo" });

    const order = await Order.findById(table.currentOrder);
    if (!order || order.status !== "open")
      return res.status(400).json({ message: "Orden no disponible" });

    const idx = parseInt(itemIndex, 10);
    if (isNaN(idx) || idx < 0 || idx >= order.items.length)
      return res.status(400).json({ message: "item inválido" });

    order.items.splice(idx, 1);
    order.total = order.items.reduce((acc, it) => acc + it.subtotal, 0);
    await order.save();

    res.json(order);
  } catch (e){
    res.status(500).json({ message: "Error quitando item" });
  }
};

// Cerrar y descontar stock
export const closeOrder = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { tableId } = req.params;

    const table = await Table.findById(tableId).session(session);
    if (!table) return res.status(404).json({ message: "Mesa no encontrada" });
    if (String(table.waiter) !== String(req.user._id))
      return res.status(403).json({ message: "Mesa atendida por otro mozo" });

    const order = await Order.findById(table.currentOrder).session(session);
    if(!order || order.status !== "open")return res.status(400).json({message:"Orden no disponible"});

    // Verficacion de sotck antes de descontar
    for(const it of order.items){
        const prod = await Product.findById(it.product).session(session);
        if(!prod) throw new Error(`Producto ${it.name} inexistente`);
        if(prod.stock < it.qtyNum){
            throw new Error (`Stock insuficiente para ${it.name}`);
        }
    }

    // Descuento de stock
    for(const it of order.items){
        const prod = await Product.findById(it.product).session(session);
        prod.stock -= it.qtyNum;
        await prod.save({session});
    }

    // Cerrar orden
    order.status = "closed";
    order.closedAt = new Date();
    // generar invoice simple(timestamp + talbe)
    order.invoiceNumber = `F-${String(order.table).slice(-4)}-${Date.now()}`
    await order.save({session});

    // Liberar mesa
    table.status = "free";
    table.waiter = null;
    table.currentOrder = null;
    table.openedAt = null;
    await table.save({session});

    await session.commitTransaction();
    res.json({message:"Venta cerrada",order});
  } catch (e) {
    await session.abortTransaction();
    res.status(400).json({message:e.message||"Error al cerrar venta"});
  }finally{
    session.endSession();
  }
};

// Obtener boletas(para admin)
export const listInvoices = async (req,res)=>{
    const invoice = await Order.find({status:"closed"})
    .populate("table","number")
    .populate("waiter","username")
    .sort({createdAt:-1});
    res.json(invoice);
};

// Obtener orden abierta de una mesa (para refrescar UI)
export const getOpenOrderByTable = async (req,res)=>{
    const {tableId} = req.params;
    const table = await Table.findById(tableId);
    if(!table || !table.currentOrder) return res.status(404).json({message:"Sin orden"});
    const order = await Order.findById(table.currentOrder);
    res.json(order);
}