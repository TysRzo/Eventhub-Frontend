import { DeleteEventUseCase } from "../application/usecases/delete-event.usecase"
import { UpdateEventUseCase } from "../application/usecases/update-event.usecase"
import { Event } from "../domain/entities/event"
import { User } from "../domain/entities/user"
import { Role } from "../domain/enums/role.enum"
import { MemoryCategoryRepository } from "../infrastructure/repositories/memory-category-repository"
import { MemoryEventRepository } from "../infrastructure/repositories/memory-event-repository"
import { MemoryVenueRepository } from "../infrastructure/repositories/memory-venue-repository"
import { FixedDateGenerator } from "./utils/fixed-date-generator"

describe("Update and delete event", () => {
    const makeUser = (id: string) =>
        new User({ id, email: `${id}@eventhub.fr`, password: "hash", firstname: id, lastname: "Martin", role: Role.USER })
    const alice = makeUser("alice")
    const bob = makeUser("bob")

    const createdAt = new Date("2026-12-01T09:00:00.000Z")
    const now = new Date("2026-12-14T09:00:00.000Z")

    const fields = {
        title: "Meetup TypeScript",
        description: "Soirée de talks",
        startDate: new Date("2027-01-15T18:30:00.000Z"),
        venueId: "venue-1",
        capacity: 50,
        price: 10,
        categoryId: "tech",
    }

    let eventRepository: MemoryEventRepository
    let updateEvent: UpdateEventUseCase
    let deleteEvent: DeleteEventUseCase

    beforeEach(async () => {
        eventRepository = new MemoryEventRepository()
        updateEvent = new UpdateEventUseCase(
            eventRepository,
            new MemoryCategoryRepository(["tech"]),
            new MemoryVenueRepository(["venue-1"]),
            new FixedDateGenerator(now)
        )
        deleteEvent = new DeleteEventUseCase(eventRepository)

        await eventRepository.save(
            new Event({ ...fields, id: "event-1", organizerId: "alice", imageUrl: null, createdAt, updatedAt: createdAt })
        )
    })

    it("should update the event of the organizer", async () => {
        await updateEvent.execute({ ...fields, eventId: "event-1", user: alice, title: "Meetup React" })

        const event = await eventRepository.findById("event-1")
        expect(event!.props.title).toEqual("Meetup React")
        expect(event!.props.createdAt).toEqual(createdAt)
        expect(event!.props.updatedAt).toEqual(now)
    })

    it("should apply the same rules as the creation", async () => {
        await expect(updateEvent.execute({ ...fields, eventId: "event-1", user: alice, capacity: 0 })).rejects.toThrow(
            "Capacity must be at least 1"
        )
    })

    it("should delete the event of the organizer", async () => {
        await deleteEvent.execute({ eventId: "event-1", user: alice })
        expect(eventRepository.events).toHaveLength(0)
    })

    it("should refuse another user", async () => {
        const message = "Only the organizer can manage this event"
        await expect(updateEvent.execute({ ...fields, eventId: "event-1", user: bob })).rejects.toThrow(message)
        await expect(deleteEvent.execute({ eventId: "event-1", user: bob })).rejects.toThrow(message)
        expect(eventRepository.events).toHaveLength(1)
    })
})
