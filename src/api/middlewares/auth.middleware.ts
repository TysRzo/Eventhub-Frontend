import { NextFunction, Request, Response } from "express"
import { User } from "../../domain/entities/user"
import { ACCESS_TOKEN_COOKIE } from "../config/auth-cookie"
import container from "../config/dependency-injection"

declare module "express-serve-static-core" {
    interface Request {
        user?: User
    }
}

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies[ACCESS_TOKEN_COOKIE]
    if (!token) {
        return res.jsonError("Unauthorized", 401)
    }

    try {
        req.user = await container.resolve("authenticator").authenticate(token)
    } catch (error) {
        return res.jsonError(error.message, 401)
    }

    next()
}
