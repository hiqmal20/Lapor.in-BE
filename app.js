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

// 1. Simpan konfigurasi CORS ke dalam satu variabel agar konsisten
const corsOptions = {
  origin: ["http://localhost:3001", "http://127.0.0.1:3001"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// 2. Terapkan ke middleware utama
app.use(cors(corsOptions));

// 3. Terapkan variabel yang sama untuk preflight OPTIONS agar tidak kembali ke default (*)
app.options("*", cors(corsOptions));

app.use(express.json());

// test route
app.get("/", (req, res) => {
  res.send("API Lapor.in");
});

// routes
app.use("/api/laporin/auth", authRoutes);
app.use("/api/laporin/laporan", laporanRoutes);
app.use("/api/laporin/users", userRoutes);
app.use("/api/laporin/laporan/:laporan_id/comments", commentRoutes);
app.use("/api/laporin/categories", categoryRoutes);

// serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// port
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Lapor.in running on port ${PORT}`);
});
