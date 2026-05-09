import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/authRoutes.js";
import laporanRoutes from "./routes/laporanRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url); 
const __dirname = path.dirname(__filename);



// middleware
app.use(cors());
app.use(express.json());

// test route
app.get("/", (req, res) => {
  res.send("API Lapor.in");
});

// routes
app.use("/api/laporin/auth", authRoutes);
// routes
app.use("/api/laporin/laporan", laporanRoutes);

app.use("/api/laporin/users", userRoutes);

app.use("/api/laporin/laporan/:laporan_id/comments", commentRoutes);

app.use("/api/laporin/categories", categoryRoutes);

// serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));




// port
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Lapor.in running on port ${PORT}`);
});