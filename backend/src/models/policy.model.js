// Modelo de política de privacidad y términos de servicio
import mongoose from "mongoose";

const policySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    version: {
      type: String,
      required: true,
      trim: true,
    },
    effectiveDate: {
      type: Date,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
      enum: ["uso", "venta", "servicio"],
    },
    
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Policy", policySchema);
