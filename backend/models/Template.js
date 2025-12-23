import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema({
  type: String,
  label: String,
  content: String,
});

const templateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    sections: [sectionSchema], // store all sections dynamically
    previewUrl: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=800", // default template cover
    },
    createdBy: { type: String, default: "Admin" },
  },
  { timestamps: true }
);

export default mongoose.model("Template", templateSchema);
