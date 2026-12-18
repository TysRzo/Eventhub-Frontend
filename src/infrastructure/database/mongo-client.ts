import mongoose, { Schema } from "mongoose"

export const connectMongo = (url: string) => mongoose.connect(url)

const eventStatsSchema = new Schema({
    _id: String,
    views: { type: Number, default: 0 },
})

export const EventStatsModel = mongoose.model("EventStats", eventStatsSchema)
