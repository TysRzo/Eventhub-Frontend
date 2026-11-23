import type { LoginGateway, ProfileGateway, RegisterGateway } from "../auth/auth.gateways";

export type Dependencies = {
    loginGateway: LoginGateway;
    registerGateway: RegisterGateway;
    profileGateway: ProfileGateway;
};
