import User from "../models/user.model.js";
import cloudinary from "../libs/cloudinary.js";


export const getUsers = async (req, res) => {
  try {
    
    const { role, search } = req.query;
    const query = { role: { $ne: "admin" } };

    if (role && ["cliente", "productor"].includes(role)) {
      query.role = role;
    } 

    if (search) {
      const regex = new RegExp(search, "i");
      query.$or = [{ username: regex }, { email: regex }];
    }

    const users = await User.find(query).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({ message: "Usuario no encontrado" });
    res.json({ message: "Usuario eliminado" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Funciones para la gestion de las imagenes a traves de Cloudinary

export const uploadavatar = async (req, res) => {
  const { path } = req.file;
  const result = await cloudinary.uploader.upload(path, {
    folder: "avatars",
  });

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar: result.secure_url },
    { new: true }
  );
  res.json({ avatar: user.avatar });
};

// Función para subir imagenes de tipos de huevo
// Se asume que el tipo de huevo se envía en el cuerpo de la solicitud
export const uploadEggImage = async (req, res) => {
  const { tipo } = req.body;
  const { path } = req.file;

  const tiposMap = {
    organico: "organico",
    granjaConvencional: "granjaConvencional",
    librePastoreo: "librePastoreo",
  };

  if (!tiposMap[tipo]) {
    return res.status(400).json({ message: "Tipo de huevo inválido" });
  }

  const result = await cloudinary.uploader.upload(path, {
    folder: "egg_types",
  });

  const field = `imagenesTiposHuevo.${tiposMap[tipo]}`;
  const update = { $set: { [field]: result.secure_url } };
  const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });

  res.json({ imagenesTiposHuevo: user.imagenesTiposHuevo });
};