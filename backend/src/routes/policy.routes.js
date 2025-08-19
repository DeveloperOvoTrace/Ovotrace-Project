import { Router } from "express";
import {
  getPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
} from "../controllers/policy.controller.js";
import { authRequired } from '../middlewares/validateToken.js';
import { adminOnly } from "../middlewares/isAdmin.js";
import { validateSchema } from "../middlewares/validator.middleware.js";
import { policySchema } from "../schemas/policy.schema.js";

const router = Router();

router.get("/policies", getPolicies);
// router.post(
//   "/policies",
//   authRequired,
//   adminOnly,
//   validateSchema(policySchema),
//   createPolicy
// );
router.post("/policies", createPolicy); 
router.put(
  "/policies/:id",
  authRequired,
  adminOnly,
  validateSchema(policySchema),
  updatePolicy
);
router.delete("/policies/:id", authRequired, adminOnly, deletePolicy);

export default router;
