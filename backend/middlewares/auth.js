import jwt from "jsonwebtoken";
import User from "../models/User.js";

// 🧩 Shared Token Verify Function
const verifyToken = async (token) => {
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("-password");
  return user;
};

// 🔒 Student or Admin (General Auth)
export const protect = async (req, res, next) => {
  let token =
    req.headers.authorization?.startsWith("Bearer") &&
    req.headers.authorization.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const user = await verifyToken(token);
    if (!user) {
      return res.status(401).json({ message: "Invalid token" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

// 🔑 Admin Only Middleware
export const adminProtect = async (req, res, next) => {
  let token =
    req.headers.authorization?.startsWith("Bearer") &&
    req.headers.authorization.split(" ")[1];

  // Fallback: use 'adminToken' if manually stored
  if (!token && req.headers.admintoken) {
    token = req.headers.admintoken;
  }

  if (!token) {
    return res.status(401).json({ message: "No admin token provided" });
  }

  try {
    const user = await verifyToken(token);

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Access denied. Admins only." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired admin token" });
  }
};
