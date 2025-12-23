import express from "express";
import Document from "../models/Document.js";
import Template from "../models/Template.js";
import { protect, adminProtect } from "../middlewares/auth.js";
import User from "../models/User.js";

const router = express.Router();

/* ✅ CREATE NEW DOCUMENT (Student or Template-Based) */
router.post("/", protect, async (req, res) => {
  try {
    const { title, content, status, metadata, templateId } = req.body;
    let finalContent = content || "";

    // 🧩 Handle template-based documents
    if (templateId) {
      const template = await Template.findById(templateId);
      if (!template)
        return res.status(404).json({
          success: false,
          message: "Template not found",
        });

      // ✅ If frontend sent filledSections object (key-value)
      if (
        content &&
        !Array.isArray(content.sections) &&
        typeof content === "object"
      ) {
        finalContent = {
          sections: template.sections.map((s) => ({
            type: s.type,
            label: s.label,
            content:
              content[s._id] !== undefined
                ? String(content[s._id])
                : s.content || "",
          })),
        };
      }

      // ✅ If frontend already sent proper structured sections
      else if (content?.sections && Array.isArray(content.sections)) {
        finalContent = content;
      }

      // ✅ If no content was sent, use default template
      else {
        finalContent = {
          sections: template.sections.map((s) => ({
            type: s.type,
            label: s.label,
            content: s.content || "",
          })),
        };
      }
    }

    const newDoc = await Document.create({
      title: title?.trim() || "Untitled Application",
      content: finalContent,
      metadata: metadata || {},
      templateId: templateId || null,
      owner: req.user._id,
      status: status === "Draft" ? "Draft" : "Pending",
      fromTemplate: !!templateId,
    });

    res.status(201).json({
      success: true,
      message: "Document created successfully",
      document: newDoc,
    });
  } catch (err) {
    console.error("❌ Error creating document:", err);
    res.status(500).json({
      success: false,
      message: "Error creating document",
      error: err.message,
    });
  }
});

/* ✅ GET ALL DOCUMENTS — Only Logged-in User */
router.get("/", protect, async (req, res) => {
  try {
    const docs = await Document.find({ owner: req.user._id }).sort({
      createdAt: -1,
    });
    res.json({ success: true, documents: docs });
  } catch (err) {
    console.error("❌ Error fetching documents:", err);
    res.status(500).json({
      success: false,
      message: "Error fetching documents",
      error: err.message,
    });
  }
});

/* ✅ GET SINGLE DOCUMENT — Only Owner */
router.get("/:id", protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc)
      return res.status(404).json({ success: false, message: "Not found" });

    if (doc.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "Access denied" });
    }

    res.json({ success: true, document: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ✅ UPDATE DOCUMENT — Only Owner */
router.put("/:id", protect, async (req, res) => {
  try {
    const { title, content, status, metadata } = req.body;
    const doc = await Document.findById(req.params.id);

    if (!doc)
      return res.status(404).json({ success: false, message: "Not found" });

    if (doc.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "You cannot edit this document" });
    }

    doc.title = title || doc.title;
    doc.content = content || doc.content;
    doc.metadata = metadata || doc.metadata;
    if (status) doc.status = status;

    const updated = await doc.save();
    res.json({
      success: true,
      message: "Updated successfully",
      document: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ✅ DELETE DOCUMENT */
router.delete("/:id", protect, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc)
      return res.status(404).json({ success: false, message: "Not found" });

    if (doc.owner.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ success: false, message: "You cannot delete this document" });
    }

    await Document.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ✅ ADMIN ROUTES */
router.get("/admin/all", adminProtect, async (req, res) => {
  try {
    const docs = await Document.find()
      .populate("owner", "name email")
      .sort({ createdAt: -1 });
    res.json({ success: true, documents: docs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put("/admin/status/:id", adminProtect, async (req, res) => {
  try {
    const { status, adminRemark } = req.body;
    if (!["Approved", "Cancelled"].includes(status)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid status" });
    }

    const updateData = { status };
    if (status === "Cancelled") updateData.adminRemark = adminRemark || "";

    const doc = await Document.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    res.json({ success: true, message: "Status updated", document: doc });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
