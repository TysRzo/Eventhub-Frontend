import { User } from "../../../domain/entities/user"
import { IUserRepository } from "../../../domain/interfaces/user-repository.interface"

export interface UpdateProfilePayload {
    user: User
    email: string
    firstname: string
    lastname: string
}

export class UpdateProfileUseCase {
    constructor(private readonly userRepository: IUserRepository) {}

    async execute({ user, email, firstname, lastname }: UpdateProfilePayload) {
        const existingUser = await this.userRepository.findByEmail(email)
        if (existingUser && existingUser.props.id !== user.props.id) {
            throw new Error("Email already exists")
        }

        const updatedUser = new User({ ...user.props, email, firstname, lastname })
        await this.userRepository.update(updatedUser)

        return updatedUser.withoutPassword()
    }
}
