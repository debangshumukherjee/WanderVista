import express from "express";
import {
  login,
  logout,
  sendOtp,
  verifyOtpAndRegister,
  forgotPassword,
  resetPassword,
  forgotUsername,
} from "../controllers/auth.controller.js";

const router = express.Router();

// --- FOR OTP VERIFICATION ---
router.post("/register", sendOtp);
router.post("/verify", verifyOtpAndRegister);

router.post("/login", login);
router.post("/logout", logout);

// --- PASSWORD AND USERNAME RESET ---
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/forgot-username", forgotUsername);

export default router;
