import { Router } from "express";
import {
  getUsers,
  deleteUser,
  uploadavatar,
  uploadEggImage,
} from "../controllers/user.controller.js";
import { authRequired } from "../middlewares/validateToken.js";
import { adminOnly } from "../middlewares/isAdmin.js";
import multer from "multer"; // Importar dependecia multer para manejar archivos-imagenes
const upload = multer({ dest: "uploads/" }); // Configuración de multer para guardar archivos en la carpeta 'uploads'

const router = Router();

router.get("/users", authRequired, adminOnly, getUsers);
router.delete("/users/:id", authRequired, adminOnly, deleteUser);

router.post(
  "/users/avatar",
  authRequired,
  upload.single("image"),
  uploadavatar
);
router.post(
  "/users/egg-image",
  authRequired,
  upload.single("image"),
  uploadEggImage
);

export default router;
