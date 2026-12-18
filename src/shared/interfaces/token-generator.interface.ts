import { TokenPayload } from "../../application/security/token-payload";

export interface ITokenGenerator {
    generate(payload: TokenPayload): string;
}