import mongoose from "mongoose";
import { createAdmin } from "./libs/createAdmin.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(
      // url de conexión a la base de datos mongoDB_atlas
      "mongodb+srv://holaovotrace2025:holaovotrace2025@ovotrace.wxlc1pb.mongodb.net/?retryWrites=true&w=majority&appName=Ovotrace"
      // url de conexión a la base de datos local
      //"mongodb://localhost/ovotrace"
    );
    await createAdmin();
  } catch (error) {
    console.log(error);
    process.exit(1);
  }
};
