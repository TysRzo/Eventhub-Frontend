import { NextFunction, Request, Response } from "express"
import { ACCESS_TOKEN_COOKIE, ACCESS_TOKEN_MAX_AGE, accessTokenCookieOptions } from "../config/auth-cookie"
import container from "../config/dependency-injection"
import { LoginUserDTO, RegisterUserDTO, UpdateProfileDTO } from "../dto/auth.dto"
import { RequestValidator } from "../utils/validate-request"

export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { errors, input } = await RequestValidator(RegisterUserDTO, req.body)
        if (errors) {
            return res.jsonError(errors, 400)
        }

        const id = await container.resolve("registerUserUseCase").execute(input)

        return res.jsonSuccess({ id }, 201)
    } catch (error) {
        if (error.message === "Email already exists") {
            return res.jsonError("Cet email est déjà utilisé", 409)
        }
        next(error)
    }
}

export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { errors, input } = await RequestValidator(LoginUserDTO, req.body)
        if (errors) {
            return res.jsonError(errors, 400)
        }

        const { token, user } = await container.resolve("loginUserUseCase").execute(input)

        res.cookie(ACCESS_TOKEN_COOKIE, token, { ...accessTokenCookieOptions, maxAge: ACCESS_TOKEN_MAX_AGE })
        return res.jsonSuccess(user)
    } catch (error) {
        if (error.message === "Wrong credentials") {
            return res.jsonError("Email ou mot de passe incorrect", 401)
        }
        next(error)
    }
}

export const me = (req: Request, res: Response) => {
    return res.jsonSuccess(req.user!.withoutPassword())
}

export const updateMe = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { errors, input } = await RequestValidator(UpdateProfileDTO, req.body)
        if (errors) {
            return res.jsonError(errors, 400)
        }

        const user = await container.resolve("updateProfileUseCase").execute({ ...input, user: req.user! })

        return res.jsonSuccess(user)
    } catch (error) {
        if (error.message === "Email already exists") {
            return res.jsonError("Cet email est déjà utilisé", 409)
        }
        next(error)
    }
}

export const logout = (req: Request, res: Response) => {
    res.clearCookie(ACCESS_TOKEN_COOKIE, accessTokenCookieOptions)
    return res.jsonSuccess(null)
}
