
import { z } from "zod";

export const policySchema = z.object({
  title: z.string({
    required_error: "El título es requerido",
  }).min(1, "El título no puede estar vacío"),
  
  version: z.string({
    required_error: "La versión es requerida",
  }).min(1, "La versión no puede estar vacía"),
  
  effectiveDate: z.string({
    required_error: "La fecha efectiva es requerida",
  }).refine((date) => !isNaN(Date.parse(date)), {
    message: "Fecha efectiva debe ser una fecha válida",
  }),
  
  content: z.string({
    required_error: "El contenido es requerido",
  }).min(1, "El contenido no puede estar vacío"),
  
  type: z.enum(["uso", "venta", "servicio"], {
    required_error: "El tipo es requerido",
    invalid_type_error: "El tipo debe ser 'uso', 'venta' o 'servicio'",
  }),
});