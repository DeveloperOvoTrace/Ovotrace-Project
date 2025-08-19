//Autorización de administrador
import User from "../models/user.model.js"; 


// Middleware para verificar si el usuario es administrador
export const adminOnly = async (req, res, next) => {
  try {
    // verificar que el usuario esté autenticado
    const user = await User.findById(req.user.id);
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Acceso denegado" });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};