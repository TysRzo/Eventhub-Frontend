import type { LoginGateway, ProfileGateway, RegisterGateway } from "../auth.gateways";
import type { AuthModel } from "../auth.model";
import { loggedOut, selectCurrentUser } from "../auth.slice";
import { login } from "../usecases/login.usecase";
import { register } from "../usecases/register.usecase";
import { updateProfile } from "../usecases/update-profile.usecase";
import { InMemoryAuthGateway, type StoredUser } from "../in-memory-auth.gateway";
import { createTestStore, inMemoryAuthDependencies } from "../../testing/tests-environment";

const ada: StoredUser = { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr", password: "Motdepasse1!" };
const adaUser: AuthModel.User = { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr" };

const setup = (initialState?: Parameters<typeof createTestStore>[0]) => {
    const authGateway = new InMemoryAuthGateway([ada]);
    const store = createTestStore({ dependencies: inMemoryAuthDependencies(authGateway), ...initialState });
    return { store, authGateway };
};

describe("login", () => {
    it("connecte l'utilisateur avec les bons identifiants", async () => {
        const { store } = setup();
        await store.dispatch(login({ email: "ada@eventhub.fr", password: "Motdepasse1!" }));
        expect(selectCurrentUser(store.getState())).toEqual(adaUser);
    });

    it("refuse un mauvais mot de passe", async () => {
        const { store } = setup();
        const result = await store.dispatch(login({ email: "ada@eventhub.fr", password: "mauvais" }));
        expect(result.payload).toBe("Email ou mot de passe incorrect");
        expect(selectCurrentUser(store.getState())).toBeNull();
    });

    it("n'appelle pas la gateway si un champ est vide", async () => {
        const loginGateway = { login: vi.fn() } satisfies LoginGateway;
        const store = createTestStore({ dependencies: { loginGateway } });
        await store.dispatch(login({ email: "", password: "" }));
        expect(loginGateway.login).not.toHaveBeenCalled();
    });
});

describe("register", () => {
    const form: AuthModel.RegisterForm = {
        firstName: "Grace",
        lastName: "Hopper",
        email: "grace@eventhub.fr",
        password: "Cobol1959!abc",
    };

    it("crée le compte et connecte l'utilisateur", async () => {
        const { store } = setup();
        await store.dispatch(register(form));
        expect(selectCurrentUser(store.getState())).toEqual({
            id: expect.any(String),
            firstName: "Grace",
            lastName: "Hopper",
            email: "grace@eventhub.fr",
        });
    });

    it("le nouveau compte peut ensuite se connecter", async () => {
        const { store } = setup();
        await store.dispatch(register(form));
        store.dispatch(loggedOut());
        await store.dispatch(login({ email: form.email, password: form.password }));
        expect(selectCurrentUser(store.getState())?.email).toBe("grace@eventhub.fr");
    });

    it("refuse un email déjà utilisé", async () => {
        const { store } = setup();
        const result = await store.dispatch(register({ ...form, email: "ada@eventhub.fr" }));
        expect(result.payload).toBe("Cet email est déjà utilisé");
        expect(selectCurrentUser(store.getState())).toBeNull();
    });

    it("n'appelle JAMAIS la gateway avec un mot de passe trop faible", async () => {
        const registerGateway = { register: vi.fn() } satisfies RegisterGateway;
        const store = createTestStore({ dependencies: { registerGateway } });
        const result = await store.dispatch(register({ ...form, password: "faible" }));
        expect(registerGateway.register).not.toHaveBeenCalled();
        expect(result.payload).toBe("Le formulaire d'inscription est invalide");
    });

    it("transforme une panne de la gateway en message d'erreur", async () => {
        const registerGateway = {
            register: vi.fn().mockRejectedValue(new Error("Serveur indisponible")),
        } satisfies RegisterGateway;
        const store = createTestStore({ dependencies: { registerGateway } });
        const result = await store.dispatch(register(form));
        expect(result.payload).toBe("Serveur indisponible");
    });
});

describe("updateProfile", () => {
    it("met à jour l'utilisateur connecté", async () => {
        const { store } = setup({ initialState: { auth: { user: adaUser } } });
        await store.dispatch(updateProfile({ ...adaUser, firstName: "Augusta" }));
        expect(selectCurrentUser(store.getState())?.firstName).toBe("Augusta");
    });

    it("la modification est bien enregistrée côté gateway (nouvel email utilisable pour se connecter)", async () => {
        const { store } = setup({ initialState: { auth: { user: adaUser } } });
        await store.dispatch(updateProfile({ ...adaUser, email: "augusta@eventhub.fr" }));
        store.dispatch(loggedOut());
        await store.dispatch(login({ email: "augusta@eventhub.fr", password: "Motdepasse1!" }));
        expect(selectCurrentUser(store.getState())?.email).toBe("augusta@eventhub.fr");
    });

    it("garde l'ancien profil si la gateway refuse", async () => {
        const authGateway = new InMemoryAuthGateway([
            ada,
            { id: "2", firstName: "Grace", lastName: "Hopper", email: "grace@eventhub.fr", password: "Cobol1959!abc" },
        ]);
        const store = createTestStore({
            dependencies: inMemoryAuthDependencies(authGateway),
            initialState: { auth: { user: adaUser } },
        });
        const result = await store.dispatch(updateProfile({ ...adaUser, email: "grace@eventhub.fr" }));
        expect(result.payload).toBe("Cet email est déjà utilisé");
        expect(selectCurrentUser(store.getState())).toEqual(adaUser);
    });

    it("refuse un profil avec un champ vide sans appeler la gateway", async () => {
        const profileGateway = { updateProfile: vi.fn() } satisfies ProfileGateway;
        const store = createTestStore({ dependencies: { profileGateway }, initialState: { auth: { user: adaUser } } });
        await store.dispatch(updateProfile({ ...adaUser, lastName: "" }));
        expect(profileGateway.updateProfile).not.toHaveBeenCalled();
    });
});

describe("loggedOut", () => {
    it("déconnecte l'utilisateur", () => {
        const { store } = setup({ initialState: { auth: { user: adaUser } } });
        store.dispatch(loggedOut());
        expect(selectCurrentUser(store.getState())).toBeNull();
    });
});
