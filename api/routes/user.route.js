import express from "express";
import {
  deleteUser,
  getUser,
  getUsers,
  updateUser,
  savePost,
  getProfilePosts,
  getNotificationNumber,
  sendUpdateEmailOtp,
  verifyAndUpdateUser,
} from "../controllers/user.controller.js";
import { verifyToken } from "../middleware/verifyToken.js";

const router = express.Router();

// --- For email verification on profile update ---
router.post("/send-update-otp", verifyToken, sendUpdateEmailOtp);
router.post("/verify-update", verifyToken, verifyAndUpdateUser);

router.get("/", getUsers);
router.post("/save", verifyToken, savePost);
router.get("/profilePosts", verifyToken, getProfilePosts);
router.get("/notification", verifyToken, getNotificationNumber);
router.get("/:id", verifyToken, getUser);
router.put("/:id", verifyToken, updateUser);
router.delete("/:id", verifyToken, deleteUser);

export default router;
