import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  toggleDutyStatus,
  getMyProfile,
} from "../controllers/userController.js";
import { getAdminDutyStatus } from "../controllers/laporanController.js";
import { authenticateToken } from "../middlewares/authmiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";

const router = express.Router();

// ================= RUTE PRIBADI =================
router.get("/me", authenticateToken, getMyProfile);
router.put("/toggle-duty/:id", authenticateToken, toggleDutyStatus);

// ================= RUTE KHUSUS (Wajib di atas /:id) =================
// Ditaruh di sini agar kata 'admin-duty' tidak dikira sebagai parameter ':id'
router.get("/admin-duty", getAdminDutyStatus);

// ================= RUTE DENGAN PARAMETER & ADMIN ONLY =================
router.get(
  "/",
  authenticateToken,
  roleMiddleware("super_admin", "superadmin"),
  getAllUsers,
);

router.get(
  "/:id", // <-- Rute ini menangkap semua teks setelah /users/, makanya harus di bawah
  authenticateToken,
  roleMiddleware("super_admin", "superadmin"),
  getUserById,
);

router.post(
  "/",
  authenticateToken,
  roleMiddleware("super_admin", "superadmin"),
  createUser,
);

router.put(
  "/:id",
  authenticateToken,
  roleMiddleware("super_admin", "superadmin"),
  updateUser,
);

router.delete(
  "/:id",
  authenticateToken,
  roleMiddleware("super_admin", "superadmin"),
  deleteUser,
);

export default router;
