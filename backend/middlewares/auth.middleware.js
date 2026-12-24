import jwt from "jsonwebtoken";

export function isAllowedAdmin(email) {
  if (!email || !process.env.ADMIN_EMAIL) return false;

  const allowedList = process.env.ADMIN_EMAIL
    .split(",")
    .map((item) => item.trim().toLowerCase());

  return allowedList.includes(email.trim().toLowerCase());
}

export const ADMIN_COOKIE_NAME = "rehman_admin_token";
export const ADMIN_ISSUER = "rehman-admin-email";

export function readAdminSession(token) {
  const decoded = jwt.verify(token, process.env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: ADMIN_ISSUER,
  });
  if (decoded.role !== "admin" || !isAllowedAdmin(decoded.email)) {
    throw new Error("Invalid admin session.");
  }
  return { email: decoded.email, role: decoded.role };
}

export function requireAdminAuth(req, res, next) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7) : null;
  const token = req.cookies?.[ADMIN_COOKIE_NAME] || bearer;
  if (!token) return res.status(401).json({ success: false, message: "Please log in to continue." });
  try {
    req.user = readAdminSession(token);
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Session expired. Please log in again." });
  }
}
