import mongoose from "mongoose";

const scanHistorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    loteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lote",
      required: true,
    },
  },
  { timestamps: true }
);

scanHistorySchema.index({ userId: 1, loteId: 1 }, { unique: true });

export default mongoose.model("ScanHistory", scanHistorySchema);