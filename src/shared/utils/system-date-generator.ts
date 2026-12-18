import { IDateGenerator } from "../../domain/interfaces/date-generator.interface"

export class SystemDateGenerator implements IDateGenerator {
    now(): Date {
        return new Date()
    }
}
