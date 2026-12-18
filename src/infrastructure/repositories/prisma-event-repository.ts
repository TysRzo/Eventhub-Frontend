import { Event } from "../../domain/entities/event"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"
import { PrismaClient } from "../../generated/prisma/client"
import { EventModel } from "../../generated/prisma/models"

export class PrismaEventRepository implements IEventRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async save(event: Event) {
        const row = await this.prisma.event.create({ data: event.props })
        return this.toEntity(row)
    }

    async update(event: Event) {
        await this.prisma.event.update({ where: { id: event.props.id }, data: event.props })
    }

    async delete(id: string) {
        await this.prisma.event.delete({ where: { id } })
    }

    async findById(id: string) {
        const row = await this.prisma.event.findUnique({ where: { id } })
        return row ? this.toEntity(row) : null
    }

    async findPage(page: number, limit: number) {
        const rows = await this.prisma.event.findMany({
            orderBy: [{ startDate: "asc" }, { id: "asc" }],
            skip: (page - 1) * limit,
            take: limit,
        })
        return rows.map(row => this.toEntity(row))
    }

    async count() {
        return this.prisma.event.count()
    }

    private toEntity(row: EventModel) {
        return new Event({ ...row, price: row.price.toNumber() })
    }
}
