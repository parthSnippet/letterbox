import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, default: "Untitled Application" },
    content: { type: mongoose.Schema.Types.Mixed, default: "" },
    status: {
      type: String,
      enum: ["Draft", "Pending", "Approved", "Cancelled"],
      default: "Pending",
    },
    metadata: {
      studentName: String,
      enrollmentNo: String,
      instituteName: String,
      className: String,
      recipient: String,
      subject: String,
      date: String,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    templateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Template",
      default: null,
    },
    fromTemplate: { type: Boolean, default: false },
    adminRemark: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("Document", documentSchema);
