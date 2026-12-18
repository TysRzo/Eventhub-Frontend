import { Router } from "express"
import { listVenues } from "../controllers/venue.controller"
import { authMiddleware } from "../middlewares/auth.middleware"

const router = Router()

router.get("/", authMiddleware, listVenues)

export { router as venueRouter }
