import nodemailer from "nodemailer";

// Create a transporter object using the default SMTP transport for Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // Your Gmail address from .env file
    pass: process.env.EMAIL_PASS, // Your 16-character App Password from .env file
  },
});

/**
 * Sends an OTP email to the specified user using Nodemailer and Gmail.
 * @param {string} to - The recipient's email address.
 * @param {string} otp - The one-time password to send.
 */
export const sendOtpEmail = async (to, otp) => {
  const mailOptions = {
    from: `"WanderVista" <${process.env.EMAIL_USER}>`, // Sender address
    to: to, // List of receivers
    subject: "Your WanderVista Account Verification Code", // Subject line
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #0d9488; text-align: center;">Welcome to WanderVista!</h2>
          <p>Thank you for registering. Please use the following One-Time Password (OTP) to verify your email address and complete your registration.</p>
          <p style="text-align: center; font-size: 28px; font-weight: bold; color: #0d9488; letter-spacing: 5px; margin: 20px 0; padding: 10px; background-color: #f0fdfa; border-radius: 5px;">${otp}</p>
          <p>This code is valid for 10 minutes.</p>
          <p>If you did not request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee;"/>
          <p style="font-size: 0.9em; color: #777;">Best regards,<br/>The WanderVista Team</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("OTP email sent successfully to:", to);
  } catch (error) {
    console.error("Error sending OTP email with Nodemailer:", error);
    throw new Error("Could not send verification email.");
  }
};

export const sendPasswordResetEmail = async (to, token) => {
  const resetLink = `${process.env.CLIENT_URL}/reset-password/${token}`;

  const mailOptions = {
    from: `"WanderVista" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: "Your WanderVista Password Reset Request",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #0d9488; text-align: center;">Password Reset Request</h2>
          <p>You requested a password reset for your WanderVista account. Please click the link below to set a new password:</p>
          <p style="text-align: center;">
            <a href="${resetLink}" style="display: inline-block; padding: 12px 25px; margin: 20px 0; font-size: 16px; color: white; background-color: #fb923c; text-decoration: none; border-radius: 5px;">Reset Password</a>
          </p>
          <p>This link is valid for 1 hour.</p>
          <p>If you did not request this, please ignore this email and your password will remain unchanged.</p>
          <hr style="border: none; border-top: 1px solid #eee;"/>
          <p style="font-size: 0.9em; color: #777;">Best regards,<br/>The WanderVista Team</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Password reset email sent successfully to:", to);
  } catch (error) {
    console.error("Error sending password reset email:", error);
    throw new Error("Could not send password reset email.");
  }
};

// --- SEND USERNAME REMINDER ---
export const sendUsernameReminderEmail = async (to, username) => {
  const mailOptions = {
    from: `"WanderVista" <${process.env.EMAIL_USER}>`,
    to: to,
    subject: "Your WanderVista Username Reminder",
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #0d9488; text-align: center;">Username Reminder</h2>
          <p>You requested a reminder for your WanderVista account username.</p>
          <p>Your username is:</p>
          <p style="text-align: center; font-size: 24px; font-weight: bold; color: #0d9488; margin: 20px 0; padding: 10px; background-color: #f0fdfa; border-radius: 5px;">${username}</p>
          <p>If you did not request this, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee;"/>
          <p style="font-size: 0.9em; color: #777;">Best regards,<br/>The WanderVista Team</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Username reminder email sent successfully to:", to);
  } catch (error) {
    console.error("Error sending username reminder email:", error);
    throw new Error("Could not send username reminder email.");
  }
};
