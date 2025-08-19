import ScanHistory from "../models/scanHistory.model.js";

export const addScan = async (req, res) => {
  const { loteId } = req.body;
  if (!loteId) {
    return res.status(400).json({ message: "loteId es requerido" });
  }

  try {
    const record = await ScanHistory.findOneAndUpdate(
      { userId: req.user.id, loteId },
      {},
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    return res.status(201).json(record);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error guardando historial" });
  }
};

export const getHistory = async (req, res) => {
  try {
    const history = await ScanHistory.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .populate("loteId");
    return res.json(history);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Error obteniendo historial" });
  }
};
