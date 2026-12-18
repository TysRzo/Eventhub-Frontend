import { ICategoryRepository } from "../../domain/interfaces/category-repository.interface"
import { PrismaClient } from "../../generated/prisma/client"

export class PrismaCategoryRepository implements ICategoryRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async exists(categoryId: string) {
        const category = await this.prisma.category.findUnique({ where: { id: categoryId } })
        return category !== null
    }

    async findAll() {
        return this.prisma.category.findMany({ orderBy: { name: "asc" } })
    }
}
