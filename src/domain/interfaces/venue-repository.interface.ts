import { Venue } from "../entities/venue"

export interface IVenueRepository {
    exists(venueId: string): Promise<boolean>
    findAll(): Promise<Venue[]>
}
