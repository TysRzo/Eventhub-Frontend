import { Event } from "../../domain/entities/event"
import { User } from "../../domain/entities/user"
import { ICategoryRepository } from "../../domain/interfaces/category-repository.interface"
import { IDateGenerator } from "../../domain/interfaces/date-generator.interface"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"
import { IVenueRepository } from "../../domain/interfaces/venue-repository.interface"

export interface UpdateEventPayload {
    eventId: string
    user: User
    title: string
    description: string
    startDate: Date
    venueId: string
    capacity: number
    price?: number
    categoryId: string
    imageUrl?: string
}

export class UpdateEventUseCase {
    constructor(
        private readonly eventRepository: IEventRepository,
        private readonly categoryRepository: ICategoryRepository,
        private readonly venueRepository: IVenueRepository,
        private readonly dateGenerator: IDateGenerator
    ) {}

    async execute(payload: UpdateEventPayload) {
        const event = await this.eventRepository.findById(payload.eventId)
        if (!event) {
            throw new Error("Event not found")
        }
        if (!event.isOrganizedBy(payload.user)) {
            throw new Error("Only the organizer can manage this event")
        }

        const now = this.dateGenerator.now()

        const updatedEvent = new Event({
            ...event.props,
            title: payload.title,
            description: payload.description,
            startDate: payload.startDate,
            venueId: payload.venueId,
            capacity: payload.capacity,
            price: payload.price ?? 0,
            categoryId: payload.categoryId,
            imageUrl: payload.imageUrl ?? event.props.imageUrl,
            updatedAt: now,
        })

        updatedEvent.validateOrThrow(now)

        const categoryExists = await this.categoryRepository.exists(payload.categoryId)
        if (!categoryExists) {
            throw new Error("Category does not exist")
        }

        const venueExists = await this.venueRepository.exists(payload.venueId)
        if (!venueExists) {
            throw new Error("Venue does not exist")
        }

        await this.eventRepository.update(updatedEvent)
    }
}
