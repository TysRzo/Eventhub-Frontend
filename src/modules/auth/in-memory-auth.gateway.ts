import type { LoginGateway, ProfileGateway, RegisterGateway } from "./auth.gateways";
import type { AuthModel } from "./auth.model";

export type StoredUser = AuthModel.User & { password: string };

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class InMemoryAuthGateway implements LoginGateway, RegisterGateway, ProfileGateway {
    private users: StoredUser[];
    private latency: number;

    constructor(users: StoredUser[] = [], latency = 0) {
        this.users = users.map((user) => ({ ...user }));
        this.latency = latency;
    }

    async login(form: AuthModel.LoginForm): Promise<AuthModel.User> {
        await delay(this.latency);
        const found = this.users.find(
            (user) => user.email === form.email.trim() && user.password === form.password,
        );
        if (!found) throw new Error("Email ou mot de passe incorrect");
        return withoutPassword(found);
    }

    async register(form: AuthModel.RegisterForm): Promise<AuthModel.User> {
        await delay(this.latency);
        const email = form.email.trim();
        if (this.isEmailTaken(email)) throw new Error("Cet email est déjà utilisé");
        const created: StoredUser = {
            id: crypto.randomUUID(),
            firstName: form.firstName.trim(),
            lastName: form.lastName.trim(),
            email,
            password: form.password,
        };
        this.users = [...this.users, created];
        return withoutPassword(created);
    }

    async updateProfile(user: AuthModel.User): Promise<AuthModel.User> {
        await delay(this.latency);
        const existing = this.users.find((u) => u.id === user.id);
        if (!existing) throw new Error("Utilisateur introuvable");
        const email = user.email.trim();
        if (this.isEmailTaken(email, user.id)) throw new Error("Cet email est déjà utilisé");
        const updated: StoredUser = {
            ...existing,
            firstName: user.firstName.trim(),
            lastName: user.lastName.trim(),
            email,
        };
        this.users = this.users.map((u) => (u.id === user.id ? updated : u));
        return withoutPassword(updated);
    }

    private isEmailTaken(email: string, exceptId?: string): boolean {
        return this.users.some((u) => u.email === email && u.id !== exceptId);
    }
}

function withoutPassword({ password: _password, ...user }: StoredUser): AuthModel.User {
    return user;
}
