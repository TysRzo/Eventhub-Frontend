import { CreateEventUseCase } from "../application/usecases/create-event.usecase"
import { User } from "../domain/entities/user"
import { Role } from "../domain/enums/role.enum"
import { MemoryCategoryRepository } from "../infrastructure/repositories/memory-category-repository"
import { MemoryEventRepository } from "../infrastructure/repositories/memory-event-repository"
import { MemoryVenueRepository } from "../infrastructure/repositories/memory-venue-repository"
import { FixedDateGenerator } from "./utils/fixed-date-generator"
import { StaticIdGenerator } from "./utils/static-id-generator"

describe("Create event", () => {
    const alice = new User({
        id: "alice",
        email: "alice@eventhub.fr",
        password: "hash",
        firstname: "Alice",
        lastname: "Martin",
        role: Role.USER,
    })
    const now = new Date("2026-12-14T09:00:00.000Z")

    let eventRepository: MemoryEventRepository
    let usecase: CreateEventUseCase

    const validPayload = {
        title: "Meetup TypeScript",
        description: "Soirée de talks autour de TypeScript",
        startDate: new Date("2027-01-15T18:30:00.000Z"),
        venueId: "venue-1",
        capacity: 50,
        price: 10,
        categoryId: "tech",
        organizer: alice,
    }

    beforeEach(() => {
        eventRepository = new MemoryEventRepository()
        usecase = new CreateEventUseCase(
            eventRepository,
            new MemoryCategoryRepository(["tech", "music", "sport"]),
            new MemoryVenueRepository(["venue-1"]),
            new StaticIdGenerator(),
            new FixedDateGenerator(now)
        )
    })

    describe("Scenario: valid payload", () => {
        it("should return the ID of the created event", async () => {
            const id = await usecase.execute(validPayload)
            expect(id).toEqual("event-1")
        })

        it("should save the event", async () => {
            const id = await usecase.execute(validPayload)
            const event = await eventRepository.findById(id)

            expect(event).not.toBeNull()
            expect(event!.props.title).toEqual("Meetup TypeScript")
            expect(event!.props.organizerId).toEqual("alice")
            expect(event!.props.createdAt).toEqual(now)
        })

        it("should be free when no price is given", async () => {
            const { price, ...withoutPrice } = validPayload
            const id = await usecase.execute(withoutPrice)
            const event = await eventRepository.findById(id)
            expect(event!.props.price).toEqual(0)
        })
    })

    describe("Scenario: no title", () => {
        it("should throw an error", async () => {
            await expect(usecase.execute({ ...validPayload, title: "   " })).rejects.toThrow("Title is required")
        })
    })

    describe("Scenario: start date in the past", () => {
        it("should throw an error", async () => {
            const payload = { ...validPayload, startDate: new Date("2026-12-01T10:00:00.000Z") }
            await expect(usecase.execute(payload)).rejects.toThrow("Start date must be in the future")
        })
    })

    describe("Scenario: no venue", () => {
        it("should throw an error", async () => {
            await expect(usecase.execute({ ...validPayload, venueId: "" })).rejects.toThrow("Venue is required")
        })
    })

    describe("Scenario: invalid capacity", () => {
        it.each([0, -5, 2.5])("should throw an error for capacity %p", async (capacity) => {
            await expect(usecase.execute({ ...validPayload, capacity })).rejects.toThrow("Capacity must be at least 1")
        })
    })

    describe("Scenario: negative price", () => {
        it("should throw an error", async () => {
            await expect(usecase.execute({ ...validPayload, price: -1 })).rejects.toThrow("Price must be a positive number")
        })
    })

    describe("Scenario: unknown category", () => {
        it("should throw an error", async () => {
            await expect(usecase.execute({ ...validPayload, categoryId: "cooking" })).rejects.toThrow("Category does not exist")
        })
    })

    describe("Scenario: unknown venue", () => {
        it("should throw an error", async () => {
            await expect(usecase.execute({ ...validPayload, venueId: "venue-99" })).rejects.toThrow("Venue does not exist")
        })
    })

    describe("Scenario: organizer not authenticated", () => {
        it("should throw an error", async () => {
            await expect(usecase.execute({ ...validPayload, organizer: null })).rejects.toThrow("Organizer must be authenticated")
        })
    })

    describe("Scenario: invalid payload", () => {
        it("should not save anything", async () => {
            await expect(usecase.execute({ ...validPayload, title: "" })).rejects.toThrow()
            expect(eventRepository.events).toHaveLength(0)
        })
    })
})
