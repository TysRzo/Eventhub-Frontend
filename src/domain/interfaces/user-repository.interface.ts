import { User } from "../entities/user"

export interface IUserRepository {
    save(user: User): Promise<void>
    update(user: User): Promise<void>
    findByEmail(email: string): Promise<User | null>
    findById(id: string): Promise<User | null>
}
