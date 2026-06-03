import express from "express";
import {
  getAllLaporan,
  getLaporanById,
  getMyLaporan,
  getAdminLaporan,
  createLaporan,
  updateStatusLaporan,
  claimLaporan, // Import fungsi claim baru
  deleteLaporan,
  updateLaporan,
} from "../controllers/laporanController.js";
import authMiddleware from "../middlewares/authmiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";
import upload from "../middlewares/uploadMiddleware.js";

const router = express.Router();

// ================= RUTE ADMIN =================
// Menampilkan laporan khusus milik admin yang sedang login saja
router.get(
  "/admin/my-laporan",
  authMiddleware,
  roleMiddleware("admin", "super_admin", "superadmin"),
  getAdminLaporan,
);

// Ambil alih/klaim laporan yang AVAILABLE
router.put(
  "/claim/:id",
  authMiddleware,
  roleMiddleware("admin", "super_admin", "superadmin"),
  claimLaporan,
);

// Admin/Super Admin update status laporan + isi note reviewer
router.put(
  "/:id/status",
  authMiddleware,
  roleMiddleware("admin", "super_admin", "superadmin"),
  updateStatusLaporan,
);

// ================= RUTE USER / CITIZEN =================
// User melihat laporan milik sendiri
router.get("/my/laporan", authMiddleware, getMyLaporan);

// User buat laporan baru
router.post("/", authMiddleware, upload.single("image"), createLaporan);

// User (pemilik) update laporan sendiri
router.put("/:id", authMiddleware, upload.single("image"), updateLaporan);

// User / Admin / Super Admin hapus laporan
router.delete("/:id", authMiddleware, deleteLaporan);

// ================= RUTE PUBLIC / UMUM =================
router.get("/", getAllLaporan);
router.get("/:id", getLaporanById);

export default router;
