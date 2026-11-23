import type { AuthModel } from "./auth.model";

export interface LoginGateway {
    login(form: AuthModel.LoginForm): Promise<AuthModel.User>;
}

export interface RegisterGateway {
    register(form: AuthModel.RegisterForm): Promise<AuthModel.User>;
}

export interface ProfileGateway {
    updateProfile(user: AuthModel.User): Promise<AuthModel.User>;
}
