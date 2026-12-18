import { NextFunction, Request, Response } from "express"

export const errorHandlerMiddleware = (error: any, req: Request, res: Response, next: NextFunction) => {
    if (error.statusCode) {
        return res.jsonError(error.message, error.statusCode)
    }

    console.error(error)
    res.jsonError("Une erreur est survenue", 500)
}
