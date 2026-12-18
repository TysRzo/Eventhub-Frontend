export interface IEventStatsRepository {
    incrementViews(eventId: string): Promise<number>
}
