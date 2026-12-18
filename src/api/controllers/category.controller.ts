import { NextFunction, Request, Response } from "express"
import container from "../config/dependency-injection"

export const listCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
        return res.jsonSuccess(await container.resolve("categoryRepository").findAll())
    } catch (error) {
        next(error)
    }
}
