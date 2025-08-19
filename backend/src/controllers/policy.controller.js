// Todo lo quw tenga que ver con las políticas de privacidad y términos de servicio
// Se quedo en desarrollo, no se ha integrado al frontend
// Existe el modelo, las rutas y el controlador
// Falta integrar al frontend
import Policy from "../models/policy.model.js";

export const getPolicies = async (req, res) => {
  try {
    const policies = await Policy.find().sort({ createdAt: -1 });
    res.json(policies);
  } catch (error) {
    console.error("Error getting policies:", error);
    res.status(500).json({ message: "Error al obtener políticas" });
  }
};

export const createPolicy = async (req, res) => {
  try {
    const { title, version, effectiveDate, content, type } = req.body;

    // Validar que todos los campos requeridos estén presentes
    if (!title || !version || !effectiveDate || !content || !type) {
      return res.status(400).json({
        message: "Todos los campos son requeridos",
        required: ["title", "version", "effectiveDate", "content", "type"],
      });
    }

    // Validar que el tipo sea válido
    if (!["uso", "venta", "servicio"].includes(type)) {
      return res.status(400).json({
        message: "Tipo inválido. Debe ser 'uso', 'venta' o 'servicio'",
      });
    }

    const newPolicy = new Policy({
      title: title.trim(),
      version: version.trim(),
      effectiveDate: new Date(effectiveDate),
      content: content.trim(),
      type,
    });

    const savedPolicy = await newPolicy.save();
    console.log("Policy created successfully:", savedPolicy._id);
    res.status(201).json(savedPolicy);
  } catch (error) {
    console.error("Error creating policy:", error);

    // Manejar errores de validación de MongoDB
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        message: "Error de validación",
        errors,
      });
    }

    // Manejar errores de duplicado (si tienes índices únicos)
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Ya existe una política con estos datos",
      });
    }

    res.status(500).json({
      message: "Error interno del servidor",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

export const updatePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const data = { ...req.body };

    if (data.effectiveDate) {
      data.effectiveDate = new Date(data.effectiveDate);
    }

    const updated = await Policy.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: "Política no encontrada" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating policy:", error);
    res.status(500).json({ message: error.message });
  }
};

export const deletePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Policy.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Política no encontrada" });
    }

    res.json({ message: "Política eliminada correctamente" });
  } catch (error) {
    console.error("Error deleting policy:", error);
    res.status(500).json({ message: error.message });
  }
};
