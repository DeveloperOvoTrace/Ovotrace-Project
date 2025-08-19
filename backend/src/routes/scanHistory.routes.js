import { Router } from "express";
import { authRequired } from "../middlewares/validateToken.js";
import { addScan, getHistory } from "../controllers/scanHistory.controller.js";

const router = Router();

router.post("/scan-history", authRequired, addScan);
router.get("/scan-history", authRequired, getHistory);

export default router;
