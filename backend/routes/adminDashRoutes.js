import express from "express";
import User from "../models/User.js";
import Document from "../models/Document.js";
import { protect } from "../middlewares/auth.js";

const router = express.Router();

// Middleware to ensure only admins access this
const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Access denied" });
  }
  next();
};

// ✅ Admin dashboard stats (frontend-aligned)
router.get("/dashboard", protect, verifyAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "student" });
    const totalApplications = await Document.countDocuments();
    const submittedApplications = await Document.countDocuments({ status: "Approved" });
    const pendingReviews = await Document.countDocuments({ status: "Pending" });

    // Optional: last 5 recent apps
    const recentApplications = await Document.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("owner", "name email")
      .lean();

    const formattedRecent = recentApplications.map((app) => ({
      _id: app._id,
      applicant: app.owner?.name || "Unknown",
      type: app.title || "Application",
      date: app.createdAt,
      status: app.status,
    }));

    res.json({
      totalApplications,
      totalUsers,
      submittedApplications,
      pendingReviews,
      recentApplications: formattedRecent,
    });
  } catch (err) {
    console.error("Error fetching admin dashboard:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
