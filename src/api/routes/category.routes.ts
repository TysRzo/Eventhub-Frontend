import { Router } from "express"
import { listCategories } from "../controllers/category.controller"
import { authMiddleware } from "../middlewares/auth.middleware"

const router = Router()

router.get("/", authMiddleware, listCategories)

export { router as categoryRouter }
