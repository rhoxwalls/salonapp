import mongoose from "mongoose";
import Table from "../models/Table.js";
import Order from "../models/Order.js";

export const openTable = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { tableId } = req.params;
    const table = await Table.findById(tableId).session(session);

    if (!table) return res.status(404).json({ message: "Mesa no encontada" });
    if (table.status === "occuped") {
      return res.status(400).json({ message: "Esta mesa ya esta ocupada" });
    }

    const order = await Order.create(
      [
        {
          table: table._id,
          waiter: req.user._id,
          items: [],
          status: "open",
          total: 0,
        },
      ],
      { session }
    );

    table.status = "occuppied";
    table.waiter = req.user._id;
    table.currentOrder = order[0]._id;
    table.openedAt = new Date();
    await table.save({session});

    await session.commitTransaction();

    res.status(201).json({ table, oreder: order[0] });
  } catch (e) {
    await session.abortTransaction();
    res.status(500).json({ message: "Error al abrir mesa" });
  } finally {
    session.endSession();
  }
};

export const getTables = async (req, res) => {
    const tables = await Table.find().populate("waiter","username");
    res.json(tables);
}