import api from "./axios";

export const addScanHistory = async (loteId: string): Promise<void> => {
  try {
    await api.post("/scan-history", { loteId });
  } catch (err) {
    console.error("Error guardando historial", err);
  }
};

export const getScanHistory = async (): Promise<any[]> => {
  try {
    const res = await api.get("/scan-history");
    return res.data;
  } catch (err) {
    console.error("Error obteniendo historial", err);
    return [];
  }
};
