import express from "express";
import {
  addMessage,
  deleteManyMessages,
} from "../controllers/message.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

router.post("/delete-many", verifyToken, deleteManyMessages);

router.post("/:chatId", verifyToken, addMessage);

export default router;
