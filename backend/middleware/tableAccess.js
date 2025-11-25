import Table from "../models/Table.js";

// Asegura que la mesa esté ocupada por este mozo( o libre si va a abrir)

export const ensureTableOwner = async (req, res, next)=>{
  console.log(">>> req.user en ensureTableOwner:", req.user);

 try {
    const {tableId}  = req.params;
    const table = await Table.findById(tableId);

    if(!table) return res.status(404).json({message:"Mesa no encontrad"});
    if (table.status === "occupied"){
        if(String(table.waiter) !== String(req.user._id)){
            return res.status(403).json({message:"Mesa atendida por otro mozo"});
        };
    };

    req.table = table;
    next();
  } catch (error) {
    res.status(500).json({message:"Error validando mesa",error})
  }
}




