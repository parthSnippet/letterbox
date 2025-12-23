import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import documentRoutes from "./routes/documentRoutes.js";
import templateRoutes from "./routes/templateRoutes.js";
import adminDashRoutes from "./routes/adminDashRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/docs", documentRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/admin", adminDashRoutes);
app.use("/api/feedback", feedbackRoutes);

export default app;
