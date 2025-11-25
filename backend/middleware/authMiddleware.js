import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  const token = req.headers["authorization"]?.split(" ")[1]; // formato: Bearer <token>

  if (!token) {
    return res.status(403).json({ error: "Token requerido" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
     // 🔑 Normalizamos siempre el mismo formato
    req.user = {
      _id: decoded._id || decoded.id, // nos aseguramos que tenga _id
      role: decoded.role,
    };

    console.log(">>> Usuario autenticado:", req.user);
    next();
  } catch (err) {
        console.error("Error en verifyToken:", err.message);

    return res.status(401).json({ error: "Token inválido o expirado" });
  }
};

export const isAdmin = (req,res, netx) =>{
  if(req.user.role !== "admin"){
    return res.status(403).json({error: "Acceso denegado. Solo Administrador"});
  }
  return  netx();
};

export const isMozo = (req, res, next)=>{
  if (!req.user) return res.status(403).json({ error: "Acceso denegado" });
  if (req.user.role !== "mozo") return res.status(403).json({ error: "Solo mozo" });
  next();
}