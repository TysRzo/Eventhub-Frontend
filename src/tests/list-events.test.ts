import { GetEventUseCase } from "../application/usecases/get-event.usecase"
import { ListEventsUseCase } from "../application/usecases/list-events.usecase"
import { Event } from "../domain/entities/event"
import { MemoryEventRepository } from "../infrastructure/repositories/memory-event-repository"

describe("Read events", () => {
    const now = new Date("2026-12-14T09:00:00.000Z")
    let eventRepository: MemoryEventRepository

    beforeEach(async () => {
        eventRepository = new MemoryEventRepository()
        for (let day = 12; day >= 1; day--) {
            await eventRepository.save(
                new Event({
                    id: `event-${day}`,
                    title: `Event ${day}`,
                    description: "",
                    startDate: new Date(Date.UTC(2027, 0, day)),
                    venueId: "venue-1",
                    capacity: 10,
                    price: 0,
                    organizerId: "alice",
                    categoryId: "tech",
                    imageUrl: null,
                    createdAt: now,
                    updatedAt: now,
                })
            )
        }
    })

    it("should return the requested page, sorted by date", async () => {
        const result = await new ListEventsUseCase(eventRepository).execute({ page: 2, limit: 5 })

        expect(result.events.map(e => e.props.id)).toEqual(["event-6", "event-7", "event-8", "event-9", "event-10"])
        expect(result.total).toEqual(12)
        expect(result.totalPages).toEqual(3)
    })

    it("should throw an error when the event does not exist", async () => {
        await expect(new GetEventUseCase(eventRepository).execute("unknown")).rejects.toThrow("Event not found")
    })
})
