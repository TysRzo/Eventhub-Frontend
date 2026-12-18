import { CookieOptions } from "express"
import { getEnv } from "./get-env"

export const ACCESS_TOKEN_COOKIE = "accessToken"
export const ACCESS_TOKEN_MAX_AGE = 24 * 60 * 60 * 1000

export const accessTokenCookieOptions: CookieOptions = {
    httpOnly: true,
    secure: getEnv("NODE_ENV") === "production",
    sameSite: "lax",
}
