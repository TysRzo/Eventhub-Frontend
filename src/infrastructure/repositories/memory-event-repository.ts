import { Event } from "../../domain/entities/event"
import { IEventRepository } from "../../domain/interfaces/event-repository.interface"

export class MemoryEventRepository implements IEventRepository {
    public events: Event[] = []

    async save(event: Event) {
        this.events.push(event)
        return event
    }

    async update(event: Event) {
        this.events = this.events.map(e => (e.props.id === event.props.id ? event : e))
    }

    async delete(id: string) {
        this.events = this.events.filter(e => e.props.id !== id)
    }

    async findById(id: string) {
        return this.events.find(e => e.props.id === id) ?? null
    }

    async findPage(page: number, limit: number) {
        const sorted = [...this.events].sort((a, b) => a.props.startDate.getTime() - b.props.startDate.getTime())
        return sorted.slice((page - 1) * limit, page * limit)
    }

    async count() {
        return this.events.length
    }
}
