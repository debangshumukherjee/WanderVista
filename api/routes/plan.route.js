import express from "express";
import { verifyToken } from "../middleware/verifyToken.js";
import { calculateTrip } from "../controllers/plan.controller.js";

const router = express.Router();

router.post("/calculate", verifyToken, calculateTrip);

export default router;
