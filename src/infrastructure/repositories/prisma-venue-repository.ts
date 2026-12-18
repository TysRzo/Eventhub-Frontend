import { IVenueRepository } from "../../domain/interfaces/venue-repository.interface"
import { PrismaClient } from "../../generated/prisma/client"

export class PrismaVenueRepository implements IVenueRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async exists(venueId: string) {
        const venue = await this.prisma.venue.findUnique({ where: { id: venueId } })
        return venue !== null
    }

    async findAll() {
        return this.prisma.venue.findMany({ orderBy: { name: "asc" } })
    }
}
