import { useEffect, useState } from "react";
import {api}  from "../../hooks/useApi";

export const TableModal = ({ mesa, closeModal }) => {
  console.log(mesa);
  const [pedido, setPedido] = useState({ producto: "", cantidad: 1 });
  const[productos, setProductos] = useState([]); 
  const [pedidos, setPedidos] = useState(mesa?.pedidos || []);
  const [total, setTotal] = useState(mesa?.total || 0);
  // cargar proguctos desde el backend
  useEffect(() => {
    const fetchProductos = async () => {
      try {
        const res = await api.get("/products");
        console.log(res)
        setProductos(res.data);
      } catch (error) {
        console.error("Error al cargar productos:", error);
      }
  };    
  fetchProductos();
}, []);

// agregar pedido a la mesa
  const agregarPedido = async () => {
    if (!pedido.producto) return;

    try {

    const producto = productos.find((p) => p._id === pedido.producto);
    console.log(producto)
    const subtotal = producto.price * pedido.cantidad;

    const nuevo = { 
    producto: producto.name,
    productoId:producto._id,
    stock:pedido.cantidad,
    unitPrice: producto.price,
    subtotal 
    };

      // await api.patch(`/sell/${pedido._id}`, pedido);
    
      // guardar en backend
      const res = await api.patch(`/products/sell/${producto._id}`, pedido);

    // actualizar estado local
setPedidos([...pedidos, res.data]);
setTotal(total + subtotal);
setPedido({ producto: "", cantidad: 1 });
    } catch (error) {
      console.error("Error al agregar pedido:", error);
    }
  };

    // cerrar mesa
  const cerrarMesa = async () => {
    try {
      await api.post(`/tables/${mesa._id}/close`);
      alert(`Mesa cerrada. Total: $${total}`);
      closeModal();
    } catch (error) {
        console.error("Error al cerrar mesa:",error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-96 shadow-lg">
        <h2 className="text-lg font-bold mb-4">Mesasasa {mesa.number}</h2>
        <p className="mb-2">Mozo: {mesa.waiter?.username || "-"}</p>

        <div className="mb-4">
          <h3 className="font-semibold">Pedidos</h3>
          <ul className="text-sm">
            {pedidos.map((p, i) => (
              <li key={i}>
                {p.cantidad}x {p.producto} - ${p.subtotal}
              </li>
            ))}
          </ul>
          <p className="font-bold mt-2">Total: ${total}</p>
        </div>

        {/* Selector de productos */}
        <div className="flex gap-2 mb-4">
          <select
            value={pedido.producto}
            onChange={(e) =>
              setPedido({ ...pedido, producto: e.target.value })
            }
            className="border p-2 rounded w-2/3"
          >
            <option value="">Seleccionar producto</option>
            {productos.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} - ${p.price}
              </option>
            ))}
          </select>

          <input
            type="number"
            value={pedido.cantidad}
            min="1"
            onChange={(e) =>
              setPedido({ ...pedido, cantidad: parseInt(e.target.value) })
            }
            className="border p-2 rounded w-1/3"
          />
        </div>

        <button
          onClick={agregarPedido}
          className="bg-blue-600 text-white px-4 py-2 rounded w-full mb-2"
        >
          Agregar Pedido
        </button>
        <button
          onClick={cerrarMesa}
          className="bg-green-600 text-white px-4 py-2 rounded w-full mb-2"
        >
          Cerrar Mesa
        </button>
        <button
          onClick={closeModal}
          className="bg-gray-500 text-white px-4 py-2 rounded w-full"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
};