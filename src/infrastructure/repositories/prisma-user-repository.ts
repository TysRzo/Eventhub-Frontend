import { User } from "../../domain/entities/user"
import { Role } from "../../domain/enums/role.enum"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"
import { PrismaClient } from "../../generated/prisma/client"
import { UserModel } from "../../generated/prisma/models"

export class PrismaUserRepository implements IUserRepository {
    constructor(private readonly prisma: PrismaClient) {}

    async save(user: User) {
        await this.prisma.user.create({ data: user.props })
    }

    async update(user: User) {
        await this.prisma.user.update({ where: { id: user.props.id }, data: user.props })
    }

    async findByEmail(email: string) {
        const row = await this.prisma.user.findUnique({ where: { email } })
        return row ? this.toEntity(row) : null
    }

    async findById(id: string) {
        const row = await this.prisma.user.findUnique({ where: { id } })
        return row ? this.toEntity(row) : null
    }

    private toEntity(row: UserModel) {
        return new User({ ...row, role: row.role as Role })
    }
}
