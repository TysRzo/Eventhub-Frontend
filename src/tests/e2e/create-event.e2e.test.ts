import request from "supertest"
import app from "../../api/app"
import container from "../../api/config/dependency-injection"
import { User } from "../../domain/entities/user"
import { Role } from "../../domain/enums/role.enum"

describe("Endpoint: POST /events", () => {
    const prisma = container.resolve("prisma")
    const alice = new User({
        id: "alice-e2e",
        email: "alice-e2e@eventhub.fr",
        password: "hash",
        firstname: "Alice",
        lastname: "Martin",
        role: Role.USER,
    })
    const cookie = `accessToken=${container.resolve("tokenGenerator").generate({ userId: alice.props.id })}`

    const payload = {
        title: "Meetup TypeScript",
        description: "Soirée de talks autour de TypeScript",
        startDate: "2099-01-15T18:30:00Z",
        venueId: "venue-1",
        capacity: 50,
        categoryId: "tech",
    }

    beforeAll(async () => {
        await container.resolve("userRepository").save(alice)
    })

    afterAll(async () => {
        await prisma.event.deleteMany({ where: { organizerId: alice.props.id } })
        await prisma.user.delete({ where: { id: alice.props.id } })
        await prisma.$disconnect()
    })

    it("should return a 201 status code and save the event", async () => {
        const response = await request(app).post("/events").set("Cookie", cookie).send(payload)
        expect(response.status).toBe(201)

        const event = await container.resolve("eventRepository").findById(response.body.data.id)
        expect(event!.props.organizerId).toBe("alice-e2e")
    })

    it("should return a 401 status code without a cookie", async () => {
        const response = await request(app).post("/events").send(payload)
        expect(response.status).toBe(401)
    })

    it("should return a 400 status code if the title is empty", async () => {
        const response = await request(app).post("/events").set("Cookie", cookie).send({ ...payload, title: "" })
        expect(response.status).toBe(400)
        expect(response.body.error.message).toBe("Le titre est obligatoire")
    })
})
