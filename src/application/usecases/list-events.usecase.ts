import { IEventRepository } from "../../domain/interfaces/event-repository.interface"

export interface ListEventsPayload {
    page: number
    limit: number
}

export class ListEventsUseCase {
    constructor(private readonly eventRepository: IEventRepository) {}

    async execute({ page, limit }: ListEventsPayload) {
        const [events, total] = await Promise.all([
            this.eventRepository.findPage(page, limit),
            this.eventRepository.count(),
        ])

        return { events, total, page, totalPages: Math.ceil(total / limit) }
    }
}
