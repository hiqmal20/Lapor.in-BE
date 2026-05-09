import express from "express";
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
} from "../controllers/userController.js";
import authMiddleware from "../middlewares/authmiddleware.js";
import roleMiddleware from "../middlewares/roleMiddleware.js";

const router = express.Router();

// semua route user hanya bisa diakses super_admin
router.get("/", authMiddleware, roleMiddleware("super_admin"), getAllUsers);
router.get("/:id", authMiddleware, roleMiddleware("super_admin"), getUserById);
router.post("/", authMiddleware, roleMiddleware("super_admin"), createUser);
router.put("/:id", authMiddleware, roleMiddleware("super_admin"), updateUser);
router.delete("/:id", authMiddleware, roleMiddleware("super_admin"), deleteUser);

export default router;