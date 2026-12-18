import { TokenPayload } from "../../application/security/token-payload";
import { ITokenGenerator } from "../interfaces/token-generator.interface";
import jwt from "jsonwebtoken";

export class JwtTokenGenerator implements ITokenGenerator {
    constructor(private readonly jwtSecret: string) {}

    generate(payload: TokenPayload): string {
        return jwt.sign(payload, this.jwtSecret, {expiresIn: "1d"})
    }
}