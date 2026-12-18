import { Router } from "express";
import { login, logout, me, register, updateMe } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authMiddleware, me)
router.patch("/me", authMiddleware, updateMe)

export {router as authRouter};
