import express from "express";
import { verifyToken } from "../middleware/verifyToken.js";
import {
  addComment,
  deleteComment,
  getComments,
} from "../controllers/comment.controller.js";

const router = express.Router();

// Public route to get comments for a post
router.get("/:postId", getComments);

// Protected routes for adding and deleting comments
router.post("/:postId", verifyToken, addComment);
router.delete("/:commentId", verifyToken, deleteComment);

export default router;
