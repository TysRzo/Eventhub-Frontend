import { IUserRepository } from "../../../domain/interfaces/user-repository.interface"
import { IPasswordHasher } from "../../../shared/interfaces/password-hasher.interface"
import { ITokenGenerator } from "../../../shared/interfaces/token-generator.interface"

export interface LoginUserPayload {
    email: string
    password: string
}

export class LoginUserUseCase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly tokenGenerator: ITokenGenerator,
        private readonly passwordHasher: IPasswordHasher
    ) {}

    async execute(payload: LoginUserPayload) {
        const user = await this.userRepository.findByEmail(payload.email)
        if (!user) {
            throw new Error("Wrong credentials")
        }

        const isPasswordValid = await this.passwordHasher.compare(payload.password, user.props.password)
        if (!isPasswordValid) {
            throw new Error("Wrong credentials")
        }

        const token = this.tokenGenerator.generate({ userId: user.props.id })

        return { token, user: user.withoutPassword() }
    }
}
