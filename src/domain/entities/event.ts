import { User } from "./user"

export interface EventProps {
    id: string
    title: string
    description: string
    startDate: Date
    venueId: string
    capacity: number
    price: number
    organizerId: string
    categoryId: string
    imageUrl: string | null
    createdAt: Date
    updatedAt: Date
}

export class Event {
    constructor(public props: EventProps) {}

    isOrganizedBy(user: User) {
        return this.props.organizerId === user.props.id
    }

    hasEmptyTitle() {
        return !this.props.title || this.props.title.trim() === ""
    }

    isInThePast(now: Date) {
        return this.props.startDate.getTime() <= now.getTime()
    }

    hasNoVenue() {
        return !this.props.venueId
    }

    hasInvalidCapacity() {
        return !Number.isInteger(this.props.capacity) || this.props.capacity < 1
    }

    hasInvalidPrice() {
        return !Number.isFinite(this.props.price) || this.props.price < 0
    }

    validateOrThrow(now: Date) {
        if (this.hasEmptyTitle()) {
            throw new Error("Title is required")
        }
        if (this.isInThePast(now)) {
            throw new Error("Start date must be in the future")
        }
        if (this.hasNoVenue()) {
            throw new Error("Venue is required")
        }
        if (this.hasInvalidCapacity()) {
            throw new Error("Capacity must be at least 1")
        }
        if (this.hasInvalidPrice()) {
            throw new Error("Price must be a positive number")
        }
    }
}
