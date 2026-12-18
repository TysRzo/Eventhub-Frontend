import { User } from "../../../domain/entities/user"
import { Role } from "../../../domain/enums/role.enum"
import { IIdGenerator } from "../../../domain/interfaces/id-generator.interface"
import { IUserRepository } from "../../../domain/interfaces/user-repository.interface"
import { IPasswordHasher } from "../../../shared/interfaces/password-hasher.interface"

export interface RegisterUserPayload {
    email: string
    password: string
    firstname: string
    lastname: string
}

export class RegisterUserUseCase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly idGenerator: IIdGenerator,
        private readonly passwordHasher: IPasswordHasher
    ) {}

    async execute(payload: RegisterUserPayload) {
        const existingUser = await this.userRepository.findByEmail(payload.email)
        if (existingUser) {
            throw new Error("Email already exists")
        }

        const user = new User({
            id: this.idGenerator.generate(),
            email: payload.email,
            password: await this.passwordHasher.hash(payload.password),
            firstname: payload.firstname,
            lastname: payload.lastname,
            role: Role.USER,
        })

        await this.userRepository.save(user)

        return user.props.id
    }
}
