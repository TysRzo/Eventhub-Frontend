import { IEventRepository } from "../../domain/interfaces/event-repository.interface"
import { IEventStatsRepository } from "../../domain/interfaces/event-stats-repository.interface"

export class RecordEventViewUseCase {
    constructor(
        private readonly eventRepository: IEventRepository,
        private readonly eventStatsRepository: IEventStatsRepository
    ) {}

    async execute(eventId: string) {
        const event = await this.eventRepository.findById(eventId)
        if (!event) {
            throw new Error("Event not found")
        }

        return this.eventStatsRepository.incrementViews(eventId)
    }
}
