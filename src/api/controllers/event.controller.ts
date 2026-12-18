import { NextFunction, Request, Response } from "express"
import container from "../config/dependency-injection"
import { EventDTO, ListEventsDTO } from "../dto/event.dto"
import { RequestValidator } from "../utils/validate-request"

const businessErrors: Record<string, string> = {
    "Title is required": "Le titre est obligatoire",
    "Start date must be in the future": "La date doit être dans le futur",
    "Venue is required": "Le lieu est obligatoire",
    "Capacity must be at least 1": "La capacité doit être d'au moins 1",
    "Price must be a positive number": "Le prix doit être positif",
    "Category does not exist": "Cette catégorie n'existe pas",
    "Venue does not exist": "Ce lieu n'existe pas",
}

const sendEventError = (error: any, res: Response, next: NextFunction) => {
    if (error.message === "Event not found") {
        return res.jsonError("Cet événement n'existe pas", 404)
    }
    if (error.message === "Only the organizer can manage this event") {
        return res.jsonError("Seul l'organisateur peut modifier ou supprimer cet événement", 403)
    }

    const message = businessErrors[error.message]
    if (message) {
        return res.jsonError(message, 400)
    }

    next(error)
}

export const createEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { errors, input } = await RequestValidator(EventDTO, req.body)
        if (errors) {
            return res.jsonError(errors, 400)
        }

        const id = await container.resolve("createEventUseCase").execute({
            ...input,
            startDate: new Date(input.startDate),
            organizer: req.user!,
        })

        return res.jsonSuccess({ id }, 201)
    } catch (error) {
        sendEventError(error, res, next)
    }
}

export const listEvents = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { errors, input } = await RequestValidator(ListEventsDTO, {
            page: Number(req.query.page ?? 1),
            limit: Number(req.query.limit ?? 10),
        })
        if (errors) {
            return res.jsonError(errors, 400)
        }

        const { events, ...pagination } = await container.resolve("listEventsUseCase").execute(input)

        return res.jsonSuccess({ events: events.map(event => event.props), ...pagination })
    } catch (error) {
        next(error)
    }
}

export const getEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const event = await container.resolve("getEventUseCase").execute(req.params.id)

        return res.jsonSuccess(event.props)
    } catch (error) {
        sendEventError(error, res, next)
    }
}

export const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { errors, input } = await RequestValidator(EventDTO, req.body)
        if (errors) {
            return res.jsonError(errors, 400)
        }

        await container.resolve("updateEventUseCase").execute({
            ...input,
            startDate: new Date(input.startDate),
            eventId: req.params.id,
            user: req.user!,
        })

        return res.jsonSuccess({ id: req.params.id })
    } catch (error) {
        sendEventError(error, res, next)
    }
}

export const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        await container.resolve("deleteEventUseCase").execute({ eventId: req.params.id, user: req.user! })

        return res.jsonSuccess(null)
    } catch (error) {
        sendEventError(error, res, next)
    }
}

export const recordEventView = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const views = await container.resolve("recordEventViewUseCase").execute(req.params.id)

        return res.jsonSuccess({ views })
    } catch (error) {
        sendEventError(error, res, next)
    }
}
