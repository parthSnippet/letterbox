import Template from "../models/Template.js";

// Create Template
export const createTemplate = async (req, res) => {
  try {
    const { title, sections, previewUrl } = req.body;

    if (!title || !sections?.length) {
      return res
        .status(400)
        .json({ message: "Title and sections are required" });
    }

    const template = new Template({ title, sections, previewUrl });
    await template.save();
    res.status(201).json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all Templates
export const getTemplates = async (req, res) => {
  try {
    const templates = await Template.find().sort({ createdAt: -1 });
    res.json(templates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single Template
export const getTemplateById = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }
    res.json(template);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
