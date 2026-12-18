import { IsInt, IsNumber, IsOptional, IsRFC3339, IsString, IsUrl, Max, Min } from "class-validator"

export class EventDTO {
    @IsString()
    title: string

    @IsString()
    description: string

    @IsRFC3339()
    startDate: string

    @IsString()
    venueId: string

    @IsNumber()
    capacity: number

    @IsOptional()
    @IsNumber({ maxDecimalPlaces: 2 })
    price?: number

    @IsString()
    categoryId: string

    @IsOptional()
    @IsUrl()
    imageUrl?: string
}

export class ListEventsDTO {
    @IsInt()
    @Min(1)
    page: number

    @IsInt()
    @Min(1)
    @Max(50)
    limit: number
}
