import { User } from "../../domain/entities/user";

export interface IAuthenticator {
    // RENVOIE L'UTILISATEUR ou LEVE une erreur si le token n'est pas valide
    authenticate(token: string): Promise<User>;
}