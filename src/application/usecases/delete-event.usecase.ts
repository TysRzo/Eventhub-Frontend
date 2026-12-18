import { User } from "../../domain/entities/user"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"

export interface DeleteEventPayload {
    eventId: string
    user: User
}

export class DeleteEventUseCase {
    constructor(private readonly eventRepository: IEventRepository) {}

    async execute({ eventId, user }: DeleteEventPayload) {
        const event = await this.eventRepository.findById(eventId)
        if (!event) {
            throw new Error("Event not found")
        }
        if (!event.isOrganizedBy(user)) {
            throw new Error("Only the organizer can manage this event")
        }

        await this.eventRepository.delete(eventId)
    }
}
