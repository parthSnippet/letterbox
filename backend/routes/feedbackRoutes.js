import express from "express";
import Feedback from "../models/Feedback.js";
import { protect, adminProtect } from "../middlewares/auth.js";

const router = express.Router();

/* ✅ Student submits feedback */
router.post("/", protect, async (req, res) => {
  try {
    const { title, description, rating } = req.body;
    if (!title || !description || !rating) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    const feedback = await Feedback.create({
      student: req.user._id,
      title,
      description,
      rating,
    });

    res.status(201).json({ success: true, message: "Feedback submitted!", feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ✅ Admin fetches all feedback */
router.get("/admin/all", adminProtect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find()
      .populate("student", "name email")
      .sort({ createdAt: -1 });

    res.json({ success: true, feedbacks });
  } catch (err) {
    console.error("Error fetching feedback:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ✅ Admin updates feedback status */
router.put("/admin/:id", adminProtect, async (req, res) => {
  try {
    const { status } = req.body;
    if (!["Pending", "Reviewed", "Completed"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    }

    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json({ success: true, message: "Status updated", feedback: updated });
  } catch (err) {
    console.error("Error updating feedback:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ✅ Public feedbacks shown on the student home page */
router.get("/public", async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ status: "Completed" })
      .populate("student", "name")
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      feedbacks: feedbacks.map((fb) => ({
        _id: fb._id,
        title: fb.title,
        description: fb.description,
        rating: fb.rating,
        student: fb.student,
      })),
    });
  } catch (err) {
    console.error("❌ Error fetching public feedback:", err);
    res.status(500).json({ success: false, message: err.message });
  }
});


export default router;
