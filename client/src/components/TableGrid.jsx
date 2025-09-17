import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api } from "../hooks/useApi";

export const TableGrid = () => {
  const { user } = useAuth();
  const [mesas, setMesas] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);

  // 📌 Obtener mesas desde backend
  const fetchMesas = async () => {
    try {
      const res = await api.get("/tables");
      console.log(res)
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
    try {
      const res = await api.post(`/tables/${id}/open`);
      fetchMesas();
      setSelectedTable(res.data);
    } catch (error) {
      alert(error.response?.data?.error || "No se pudo abrir la mesa");
    }
  };

  // 📌 Cerrar mesa
  const closeMesa = async (id) => {
    try {
      await api.post(`/tables/${id}/close`);
      fetchMesas();
      setSelectedTable(null);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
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
      {selectedTable && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg w-[400px] shadow-lg">
            <h2 className="text-lg font-bold mb-4">
              Mesa {selectedTable.number}
            </h2>

            {selectedTable.status === "free" ? (
              <button
                onClick={() => openMesa(selectedTable._id)}
                className="bg-green-600 text-white px-4 py-2 rounded"
              >
                Abrir mesa
              </button>
            ) : (
              <>
                <p>
                  Atendida por:{" "}
                  <strong>{selectedTable.waiter?.username}</strong>
                </p>

                <h3 className="font-bold mt-4 mb-2">Pedidos</h3>
                <ul className="border p-2 rounded max-h-40 overflow-y-auto">
                  {selectedTable.currentOrder?.items.map((item, i) => (
                    <li key={i} className="flex justify-between">
                      <span>
                        {item.product.name} x{item.quantity}
                      </span>
                      <span>${item.price * item.quantity}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => closeMesa(selectedTable._id)}
                    className="bg-red-600 text-white px-4 py-2 rounded"
                  >
                    Cerrar mesa
                  </button>
                  <button
                    onClick={() => setSelectedTable(null)}
                    className="bg-gray-500 text-white px-4 py-2 rounded"
                  >
                    Salir
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
