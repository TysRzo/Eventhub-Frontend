import { Event } from "../entities/event"

export interface IEventRepository {
    save(event: Event): Promise<Event>
    update(event: Event): Promise<void>
    delete(id: string): Promise<void>
    findById(id: string): Promise<Event | null>
    findPage(page: number, limit: number): Promise<Event[]>
    count(): Promise<number>
}
