import express from "express";
import { login, register, getProfile, updateProfile, changePassword } from "../controllers/authController.js";
import authmiddleware from "../middlewares/authmiddleware.js"


const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/me", authmiddleware, getProfile);

router.put("/profile", authmiddleware, updateProfile);
router.put("/change-password", authmiddleware, changePassword);


export default router;