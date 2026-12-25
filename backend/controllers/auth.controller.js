import jwt from "jsonwebtoken";
import { hosted } from "../config/runtime.js";
import { sendOTP, verifyOTP } from "../services/otp.service.js";
import { isAllowedAdmin, ADMIN_COOKIE_NAME, ADMIN_ISSUER } from "../middlewares/auth.middleware.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cookieOptions(req) {
  const isSecure =
    hosted ||
    req.secure ||
    req.headers["x-forwarded-proto"] === "https";

  return {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
  };
}

// Send the sign-in code to an allowed admin address.
export const sendOtp = async (req, res) => {
  try {
    const email = (typeof req.body?.email === "string" ? req.body.email : "").trim().toLowerCase();

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (!isAllowedAdmin(email)) {
      return res.status(403).json({
        success: false,
        message: "This email does not have admin access.",
      });
    }

    const result = await sendOTP(email);
    return res.status(result.status).json({
      success: result.success,
      email,
      message: result.message,
    });
  } catch (error) {
    console.error("Send OTP request failed.", error.name);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while sending OTP.",
    });
  }
};

// Verify the code before creating a session.
export const verifyOtp = async (req, res) => {
  try {
    const email = (typeof req.body?.email === "string" ? req.body.email : "").trim().toLowerCase();
    const otp = String(req.body?.otp || "").replace(/\s+/g, "");

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Valid email is required.",
      });
    }

    if (!/^\d{4}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 4-digit code.",
      });
    }

    if (!isAllowedAdmin(email)) {
      return res.status(403).json({
        success: false,
        message: "This email does not have admin access.",
      });
    }

    const result = await verifyOTP(email, otp);
    if (!result.success) {
      return res.status(result.status).json({
        success: false,
        message: result.message,
      });
    }

    const admin = { email, role: "admin" };
    const token = jwt.sign(admin, process.env.JWT_SECRET, {
      issuer: ADMIN_ISSUER,
      expiresIn: process.env.JWT_EXPIRES_IN || "12h",
    });

    res.cookie(ADMIN_COOKIE_NAME, token, {
      ...cookieOptions(req),
      maxAge: 12 * 60 * 60 * 1000, // 12 hours
    });

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      admin,
    });
  } catch (error) {
    console.error("Verify OTP request failed.", error.name);
    return res.status(500).json({
      success: false,
      message: "Something went wrong while verifying OTP.",
    });
  }
};

export const logout = (req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, cookieOptions(req));
  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};

export const status = (req, res) => {
  return res.status(200).json({
    success: true,
    admin: req.user,
  });
};
