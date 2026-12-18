import { asClass, asValue, createContainer, InjectionMode } from "awilix"
import { LoginUserUseCase } from "../../application/usecases/auth/login-user.usecase"
import { RegisterUserUseCase } from "../../application/usecases/auth/register-user.usecase"
import { UpdateProfileUseCase } from "../../application/usecases/auth/update-profile.usecase"
import { CreateEventUseCase } from "../../application/usecases/create-event.usecase"
import { DeleteEventUseCase } from "../../application/usecases/delete-event.usecase"
import { GetEventUseCase } from "../../application/usecases/get-event.usecase"
import { ListEventsUseCase } from "../../application/usecases/list-events.usecase"
import { RecordEventViewUseCase } from "../../application/usecases/record-event-view.usecase"
import { UpdateEventUseCase } from "../../application/usecases/update-event.usecase"
import { ICategoryRepository } from "../../domain/interfaces/category-repository.interface"
import { IDateGenerator } from "../../domain/interfaces/date-generator.interface"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"
import { IEventStatsRepository } from "../../domain/interfaces/event-stats-repository.interface"
import { IIdGenerator } from "../../domain/interfaces/id-generator.interface"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"
import { IVenueRepository } from "../../domain/interfaces/venue-repository.interface"
import { PrismaClient } from "../../generated/prisma/client"
import { prisma } from "../../infrastructure/database/prisma-client"
import { MongoEventStatsRepository } from "../../infrastructure/repositories/mongo-event-stats-repository"
import { PrismaCategoryRepository } from "../../infrastructure/repositories/prisma-category-repository"
import { PrismaEventRepository } from "../../infrastructure/repositories/prisma-event-repository"
import { PrismaUserRepository } from "../../infrastructure/repositories/prisma-user-repository"
import { PrismaVenueRepository } from "../../infrastructure/repositories/prisma-venue-repository"
import { IAuthenticator } from "../../shared/interfaces/authenticator.interface"
import { IPasswordHasher } from "../../shared/interfaces/password-hasher.interface"
import { ITokenGenerator } from "../../shared/interfaces/token-generator.interface"
import { JwtAuthenticator } from "../../shared/services/jwt-authenticator"
import { BcryptPasswordHasher } from "../../shared/utils/bcrypt-password-hasher"
import { JwtTokenGenerator } from "../../shared/utils/jwt-token-generator"
import { SystemDateGenerator } from "../../shared/utils/system-date-generator"
import { UuidGenerator } from "../../shared/utils/uuid-generator"
import { getEnv } from "./get-env"

export interface Dependencies {
    prisma: PrismaClient
    jwtSecret: string
    idGenerator: IIdGenerator
    dateGenerator: IDateGenerator
    passwordHasher: IPasswordHasher
    tokenGenerator: ITokenGenerator
    authenticator: IAuthenticator
    userRepository: IUserRepository
    eventRepository: IEventRepository
    categoryRepository: ICategoryRepository
    venueRepository: IVenueRepository
    eventStatsRepository: IEventStatsRepository
    registerUserUseCase: RegisterUserUseCase
    loginUserUseCase: LoginUserUseCase
    updateProfileUseCase: UpdateProfileUseCase
    createEventUseCase: CreateEventUseCase
    listEventsUseCase: ListEventsUseCase
    getEventUseCase: GetEventUseCase
    updateEventUseCase: UpdateEventUseCase
    deleteEventUseCase: DeleteEventUseCase
    recordEventViewUseCase: RecordEventViewUseCase
}

// CLASSIC : awilix lit le NOM des paramètres de chaque constructeur
// constructor(userRepository) reçoit ce qui est enregistré sous "userRepository"
const container = createContainer<Dependencies>({
    injectionMode: InjectionMode.CLASSIC,
})

container.register({
    prisma: asValue(prisma),
    jwtSecret: asValue(getEnv("JWT_SECRET")),
    idGenerator: asClass(UuidGenerator).singleton(),
    dateGenerator: asClass(SystemDateGenerator).singleton(),
    passwordHasher: asClass(BcryptPasswordHasher).singleton(),
    tokenGenerator: asClass(JwtTokenGenerator).singleton(),
    authenticator: asClass(JwtAuthenticator).singleton(),
    userRepository: asClass(PrismaUserRepository).singleton(),
    eventRepository: asClass(PrismaEventRepository).singleton(),
    categoryRepository: asClass(PrismaCategoryRepository).singleton(),
    venueRepository: asClass(PrismaVenueRepository).singleton(),
    eventStatsRepository: asClass(MongoEventStatsRepository).singleton(),
    registerUserUseCase: asClass(RegisterUserUseCase).singleton(),
    loginUserUseCase: asClass(LoginUserUseCase).singleton(),
    updateProfileUseCase: asClass(UpdateProfileUseCase).singleton(),
    createEventUseCase: asClass(CreateEventUseCase).singleton(),
    listEventsUseCase: asClass(ListEventsUseCase).singleton(),
    getEventUseCase: asClass(GetEventUseCase).singleton(),
    updateEventUseCase: asClass(UpdateEventUseCase).singleton(),
    deleteEventUseCase: asClass(DeleteEventUseCase).singleton(),
    recordEventViewUseCase: asClass(RecordEventViewUseCase).singleton(),
})

export default container
