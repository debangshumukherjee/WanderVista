import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import {
  sendOtpEmail,
  sendPasswordResetEmail,
  sendUsernameReminderEmail,
} from "../lib/emailService.js";
import crypto from "crypto";

// In-memory store for OTPs and user data.
const otpStore = new Map();

// --- SEND OTP AND STORE USER DATA TEMPORARILY ---
export const sendOtp = async (req, res) => {
  const { firstname, middlename, lastname, username, email, password } =
    req.body;

  try {
    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Username or email already exists!" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedPassword = await bcrypt.hash(password, 10);
    const expires = Date.now() + 10 * 60 * 1000; // OTP expires in 10 minutes

    otpStore.set(email, {
      userData: {
        firstname,
        middlename,
        lastname,
        username,
        email,
        password: hashedPassword,
      },
      otp,
      expires,
    });

    await sendOtpEmail(email, otp);

    res
      .status(200)
      .json({ message: "OTP sent to your email successfully. Please verify." });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to send OTP. Please try again." });
  }
};

// --- VERIFY OTP AND CREATE USER ---
export const verifyOtpAndRegister = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const storedData = otpStore.get(email);

    if (!storedData) {
      return res.status(400).json({
        message:
          "Invalid email or OTP has expired. Please try registering again.",
      });
    }

    if (Date.now() > storedData.expires) {
      otpStore.delete(email);
      return res
        .status(400)
        .json({ message: "OTP has expired. Please try registering again." });
    }

    if (storedData.otp !== otp) {
      return res
        .status(400)
        .json({ message: "Invalid OTP. Please check the code and try again." });
    }

    await prisma.user.create({
      data: storedData.userData,
    });

    otpStore.delete(email);

    res
      .status(201)
      .json({ message: "User created successfully! You can now log in." });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      message: "Failed to create user. An unexpected error occurred.",
    });
  }
};

// --- FORGOT USERNAME CONTROLLER ---
export const forgotUsername = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      await sendUsernameReminderEmail(user.email, user.username);
    }
    // Always send a generic success message to prevent email enumeration
    return res.status(200).json({
      message:
        "If an account with that email exists, a username reminder has been sent.",
    });
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json({ message: "Error processing forgot username request." });
  }
};

// --- FORGOT PASSWORD CONTROLLER ---
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(200).json({
        message:
          "If an account with that email exists, a reset link has been sent.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    const passwordResetToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const passwordResetExpires = new Date(Date.now() + 3600000);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: passwordResetToken,
        resetPasswordExpires: passwordResetExpires,
      },
    });

    await sendPasswordResetEmail(user.email, resetToken);

    res.status(200).json({
      message:
        "If an account with that email exists, a reset link has been sent.",
    });
  } catch (err) {
    console.log(err);
    res
      .status(500)
      .json({ message: "Error processing forgot password request." });
  }
};

// --- RESET PASSWORD CONTROLLER ---
export const resetPassword = async (req, res) => {
  const { password } = req.body;
  const { token } = req.params;

  try {
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { gt: new Date() },
      },
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Password reset token is invalid or has expired." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    res.status(200).json({
      message: "Password has been successfully reset. You can now log in.",
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to reset password." });
  }
};

// --- LOGIN AND LOGOUT ---
export const login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) return res.status(400).json({ message: "Invalid Credentials!" });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res.status(400).json({ message: "Invalid Credentials!" });
    const age = 1000 * 60 * 60 * 24 * 7;
    const token = jwt.sign(
      { id: user.id, isAdmin: false },
      process.env.JWT_SECRET_KEY,
      { expiresIn: age }
    );
    const { password: userPassword, ...userInfo } = user;
    res
      .cookie("token", token, { httpOnly: true, maxAge: age })
      .status(200)
      .json(userInfo);
    console.log("Login Successful!");
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to login!" });
  }
};

export const logout = (req, res) => {
  res.clearCookie("token").status(200).json({ message: "Logout Successful" });
  console.log("Logout Successful!");
};
