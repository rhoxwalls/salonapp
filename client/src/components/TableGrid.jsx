import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api } from "../hooks/useApi";
import { TableModal } from "./TableComponents/TableModal";

export const TableGrid = () => {
  const { user } = useAuth();
  const [mesas, setMesas] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
 
   
  // 📌 Obtener mesas desde backend
  const fetchMesas = async () => {
    try {
      const res = await api.get("/tables");
      setMesas(res.data);
    } catch (error) {
      console.error("Error al cargar mesas:", error);
    }
  };

  useEffect(() => {
    fetchMesas();
  }, []);

  // 📌 Abrir mesa
  const openMesa = async (id) => {
    console.log(id)

    try {
      const res = await api.post(`/tables/${id}/open`);
      fetchMesas();
      setSelectedTable(res.data);
    } catch (error) {
      alert(error.response?.data?.error || "No se pudo abrir la mesa");
    }
  };

  // 📌 Cerrar modal
const handleCloseModal = ()=>{
  setSelectedTable(null)
}


// cerrar mesa venta
  // const closeMesa = async (id) => {
  //   try {
  //     await api.post(`/tables/${id}/close`);
  //     fetchMesas();
  //     setSelectedTable(null);
  //   } catch (error) {
  //     console.error(error);
  //   }
  // };

  return (
    <>  
      {/* 📌 Grid de mesas */}
      <div className="grid grid-cols-3 gap-4">
        {mesas.map((mesa) => (
          <div
            key={mesa._id}
            onClick={() => setSelectedTable(mesa)}
            className={`p-6 rounded-xl shadow-md text-center font-bold cursor-pointer ${
              mesa.status === "occupied" ? "bg-red-300" : "bg-green-300"
            }`}
          >
            Mesa {mesa.number}
            <div className="text-sm mt-1">
              {mesa.waiter && `Atendida por ${mesa.waiter.username}`}
            </div>
          </div>
        ))}
      </div>

      {/* 📌 Modal de mesa seleccionada */}
       {
        selectedTable && (
          <TableModal 
          mesa ={selectedTable}
          closeModal ={handleCloseModal} 
          onClick={openMesa}
          />
      )
       }
    </>
  );
};
