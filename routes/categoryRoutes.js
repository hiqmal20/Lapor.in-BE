import express from "express";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import authMiddleware from "../middlewares/authmiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";

const router = express.Router();

// public - semua bisa lihat kategori
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

// hanya admin, super_admin, atau superadmin yang bisa CRUD kategori
router.post(
  "/",
  authMiddleware,
  roleMiddleware("admin", "super_admin", "superadmin"),
  createCategory,
);
router.put(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "super_admin", "superadmin"),
  updateCategory,
);
router.delete(
  "/:id",
  authMiddleware,
  roleMiddleware("admin", "super_admin", "superadmin"),
  deleteCategory,
);

export default router;
