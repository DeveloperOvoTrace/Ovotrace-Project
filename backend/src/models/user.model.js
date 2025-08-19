import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["cliente", "productor", "admin"],
      required: true,
    },

    avatar: String, // Nuevo campo para la gestion de la imagenes

    // Imagenes de tipos de huevo perfil productor
    // Se asume que se guardan como URLs de Cloudinary
    imagenesTiposHuevo: {
      organico: String,
      granjaConvencional: String,
      librePastoreo: String,
    },

    // email verification
    emailVerified: {
      type: Boolean,
      default: false,
    },
    emailVerificationToken: String,
    emailVerificationExpires: Date,

    // Campos para la recuperación de contraseña
    resetPasswordToken: String,
    resetPasswordExpires: Date,
  },

  {
    timestamps: true,
  }
);

export default mongoose.model("User", userSchema);
