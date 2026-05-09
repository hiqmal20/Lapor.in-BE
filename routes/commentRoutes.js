import express from "express";
import {
  getKomentarByLaporan,
  addKomentar,
  deleteKomentar,
} from "../controllers/commentController.js";
import authMiddleware from "../middlewares/authmiddleware.js";

const router = express.Router({ mergeParams: true }); // ← mergeParams penting!

// GET semua komentar di laporan tertentu (public)
router.get("/", getKomentarByLaporan);

// POST tambah komentar (harus login)
router.post("/", authMiddleware, addKomentar);

// DELETE komentar (pemilik / admin / super_admin)
router.delete("/:id", authMiddleware, deleteKomentar);

export default router;