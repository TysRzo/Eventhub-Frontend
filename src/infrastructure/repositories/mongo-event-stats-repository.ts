import { IEventStatsRepository } from "../../domain/interfaces/event-stats-repository.interface"
import { EventStatsModel } from "../database/mongo-client"

export class MongoEventStatsRepository implements IEventStatsRepository {
    async incrementViews(eventId: string) {
        const stats = await EventStatsModel.findByIdAndUpdate(
            eventId,
            { $inc: { views: 1 } },
            { upsert: true, new: true }
        )
        return stats.views
    }
}
