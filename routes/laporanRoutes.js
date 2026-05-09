import express from "express";
import {
  getAllLaporan,
  getLaporanById,
  getMyLaporan,
  createLaporan,
  updateStatusLaporan,
  deleteLaporan,
} from "../controllers/laporanController.js";
import authMiddleware from "../middlewares/authmiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// public - semua bisa lihat
router.get("/", getAllLaporan);
router.get("/:id", getLaporanById);

// user login - laporan sendiri
router.get("/my/laporan", authMiddleware, getMyLaporan);

// user login - buat laporan (dengan upload gambar)
router.post("/", authMiddleware, upload.single("image"), createLaporan);

// admin & super_admin - update status
router.put("/:id/status", authMiddleware, roleMiddleware("admin", "super_admin"), updateStatusLaporan);

// user (pemilik) / admin / super_admin - hapus laporan
router.delete("/:id", authMiddleware, deleteLaporan);

export default router;