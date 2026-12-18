import { User } from "../../domain/entities/user"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"

export class MemoryUserRepository implements IUserRepository {
    private users: User[] = []

    async save(user: User) {
        this.users.push(user)
    }

    async update(user: User) {
        this.users = this.users.map(u => (u.props.id === user.props.id ? user : u))
    }

    async findByEmail(email: string) {
        return this.users.find(u => u.props.email === email) ?? null
    }

    async findById(id: string) {
        return this.users.find(u => u.props.id === id) ?? null
    }
}
