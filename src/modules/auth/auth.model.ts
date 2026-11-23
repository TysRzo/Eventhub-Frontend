export namespace AuthModel {
    export type User = {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
    };

    export type LoginForm = {
        email: string;
        password: string;
    };

    export type RegisterForm = {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
    };

    export type ProfileForm = Omit<User, "id">;
}
