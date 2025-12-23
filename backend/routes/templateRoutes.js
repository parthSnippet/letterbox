import express from "express";
import Template from "../models/Template.js";
import {
  createTemplate,
  getTemplates,
  getTemplateById,
} from "../controllers/templateController.js";

const router = express.Router();

// ✅ Create new template
router.post("/", createTemplate);

// ✅ Get all templates
router.get("/", getTemplates);

// ✅ Get single template by ID
router.get("/:id", getTemplateById);

// ✅ Update a template 
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, sections } = req.body;

    if (!title || !Array.isArray(sections)) {
      return res.status(400).json({ message: "Invalid request body" });
    }

    // Replace the sections array entirely
    const updated = await Template.findByIdAndUpdate(
      id,
      { title, sections },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.json(updated);
  } catch (err) {
    console.error("❌ Update Error:", err);
    res.status(500).json({
      message: "Server error while updating template",
      error: err.message,
    });
  }
});

// ✅ Delete a template (fixed)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // ✅ Validate ObjectId format to prevent Mongoose errors
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: "Invalid template ID format" });
    }

    const deleted = await Template.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Template not found" });
    }

    res.json({ message: "Template deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting template:", err);
    res.status(500).json({ message: "Server error while deleting template" });
  }
});

export default router;
