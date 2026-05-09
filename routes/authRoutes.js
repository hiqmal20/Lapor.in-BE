import express from "express";
import { login, register, getProfile } from "../controllers/authController.js";
import authmiddleware from "../middlewares/authmiddleware.js"


const router = express.Router();

router.post("/register", register);
router.post("/login", login);

router.get("/me", authmiddleware, getProfile);

export default router;