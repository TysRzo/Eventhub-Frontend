import { LoginUserUseCase } from "../application/usecases/auth/login-user.usecase"
import { RegisterUserUseCase } from "../application/usecases/auth/register-user.usecase"
import { Role } from "../domain/enums/role.enum"
import { MemoryUserRepository } from "../infrastructure/repositories/memory-user-repository"
import { BcryptPasswordHasher } from "../shared/utils/bcrypt-password-hasher"
import { JwtTokenGenerator } from "../shared/utils/jwt-token-generator"
import { StaticIdGenerator } from "./utils/static-id-generator"

describe("Authentication", () => {
    const ada = { email: "ada@eventhub.fr", password: "Motdepasse1!", firstname: "Ada", lastname: "Lovelace" }

    let userRepository: MemoryUserRepository
    let register: RegisterUserUseCase
    let login: LoginUserUseCase

    beforeEach(async () => {
        const passwordHasher = new BcryptPasswordHasher()
        userRepository = new MemoryUserRepository()
        register = new RegisterUserUseCase(userRepository, new StaticIdGenerator(), passwordHasher)
        login = new LoginUserUseCase(userRepository, new JwtTokenGenerator("secret"), passwordHasher)
        await register.execute(ada)
    })

    it("should save the user with a hashed password and the user role", async () => {
        const user = await userRepository.findByEmail(ada.email)
        expect(user!.props.password).not.toEqual(ada.password)
        expect(user!.props.role).toEqual(Role.USER)
    })

    it("should refuse an email already used", async () => {
        await expect(register.execute(ada)).rejects.toThrow("Email already exists")
    })

    it("should return a token and the user without the password", async () => {
        const { token, user } = await login.execute(ada)
        expect(token).toEqual(expect.any(String))
        expect(user).not.toHaveProperty("password")
    })

    it("should refuse a wrong password", async () => {
        await expect(login.execute({ ...ada, password: "mauvais" })).rejects.toThrow("Wrong credentials")
    })
})
