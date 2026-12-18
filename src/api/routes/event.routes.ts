import { Router } from "express"
import { createEvent, deleteEvent, getEvent, listEvents, recordEventView, updateEvent } from "../controllers/event.controller"
import { authMiddleware } from "../middlewares/auth.middleware"

const router = Router()

router.get("/", authMiddleware, listEvents)
router.get("/:id", authMiddleware, getEvent)
router.post("/", authMiddleware, createEvent)
router.put("/:id", authMiddleware, updateEvent)
router.delete("/:id", authMiddleware, deleteEvent)
router.post("/:id/views", authMiddleware, recordEventView)

export { router as eventRouter }
