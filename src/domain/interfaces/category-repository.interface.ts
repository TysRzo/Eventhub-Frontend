import { Category } from "../entities/category"

export interface ICategoryRepository {
    exists(categoryId: string): Promise<boolean>
    findAll(): Promise<Category[]>
}
