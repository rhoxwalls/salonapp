// scripts/seedTables.js
import mongoose from "mongoose";
import Table from "../models/Table.js";

mongoose.connect("mongodb+srv://edraaz199123:ACrhDPusbXd5K69D@cluster0.abxep62.mongodb.net/salonapp?retryWrites=true&w=majority&appName=Cluster0");

const seedTables = async () => {
  for (let i = 1; i <= 15; i++) {
    await Table.updateOne(
      { number: i },
      { $setOnInsert: { number: i, status: "free" } },
      { upsert: true }
    );
  }
  console.log("Mesas creadas");
  process.exit();
};

seedTables();