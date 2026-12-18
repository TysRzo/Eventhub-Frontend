import { prisma } from "../src/infrastructure/database/prisma-client"
import { BcryptPasswordHasher } from "../src/shared/utils/bcrypt-password-hasher"

const categories = [
    { id: "tech", name: "Tech" },
    { id: "music", name: "Musique" },
    { id: "sport", name: "Sport" },
]

const venues = [
    { id: "venue-1", name: "La Grande Salle", address: "12 rue de la République", city: "Lyon" },
    { id: "venue-2", name: "Le Hangar", address: "8 quai des Docks", city: "Paris" },
]

const events = [
    { title: "Meetup TypeScript", categoryId: "tech", price: 0 },
    { title: "Concert de jazz", categoryId: "music", price: 25 },
    { title: "Tournoi de futsal", categoryId: "sport", price: 5 },
    { title: "Conférence React", categoryId: "tech", price: 40 },
    { title: "Soirée électro", categoryId: "music", price: 15 },
    { title: "Initiation à l'escalade", categoryId: "sport", price: 12.5 },
    { title: "Hackathon santé", categoryId: "tech", price: 0 },
    { title: "Scène ouverte", categoryId: "music", price: 0 },
    { title: "Course solidaire de 10 km", categoryId: "sport", price: 10 },
    { title: "Atelier Docker", categoryId: "tech", price: 20 },
    { title: "Récital de piano", categoryId: "music", price: 30 },
    { title: "Cours de yoga géant", categoryId: "sport", price: 8 },
    { title: "Journée cybersécurité", categoryId: "tech", price: 35 },
    { title: "Festival rock", categoryId: "music", price: 45 },
    { title: "Open de badminton", categoryId: "sport", price: 6 },
]

const seed = async () => {
    await prisma.category.createMany({ data: categories, skipDuplicates: true })
    await prisma.venue.createMany({ data: venues, skipDuplicates: true })

    const ada = await prisma.user.upsert({
        where: { email: "ada@eventhub.fr" },
        update: {},
        create: {
            id: "ada",
            email: "ada@eventhub.fr",
            password: await new BcryptPasswordHasher().hash("Motdepasse1!"),
            firstname: "Ada",
            lastname: "Lovelace",
        },
    })

    const now = new Date()
    await prisma.event.createMany({
        data: events.map((event, index) => ({
            ...event,
            id: `event-${index + 1}`,
            description: `${event.title} : venez nombreux !`,
            startDate: new Date(Date.UTC(2027, 1, 1 + index * 7, 18, 30)),
            venueId: venues[index % venues.length].id,
            capacity: 50,
            organizerId: ada.id,
            createdAt: now,
            updatedAt: now,
        })),
        skipDuplicates: true,
    })
}

seed()
    .then(() => console.log("✅ Seed terminé"))
    .finally(() => prisma.$disconnect())
