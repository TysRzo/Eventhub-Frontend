import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppRouter } from "../components/AppRouter";
import type { AuthModel } from "../../auth/auth.model";
import { InMemoryAuthGateway } from "../../auth/in-memory-auth.gateway";
import { renderWithStore } from "../../testing/render-with-store";
import { inMemoryAuthDependencies } from "../../testing/tests-environment";

describe("AppRouter", () => {
    const ada: AuthModel.User = { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr" };

    const setup = (route: string, user: AuthModel.User | null = null) => {
        const authGateway = new InMemoryAuthGateway([{ ...ada, password: "Motdepasse1!" }]);
        return renderWithStore(<AppRouter />, { route, dependencies: inMemoryAuthDependencies(authGateway), initialState: { auth: { user } } });
    };

    describe("routes", () => {
        it("/login affiche la connexion", () => {
            setup("/login");
            expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
        });

        it("/register affiche l'inscription", () => {
            setup("/register");
            expect(screen.getByRole("heading", { name: "Inscription" })).toBeInTheDocument();
        });

        it("/profile affiche le profil si on est connecté", () => {
            setup("/profile", ada);
            expect(screen.getByRole("heading", { name: "Mon profil" })).toBeInTheDocument();
        });
    });

    describe("redirections", () => {
        it("/profile renvoie vers la connexion si personne n'est connecté", () => {
            setup("/profile");
            expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
        });

        it.each(["/", "/nimporte-quoi"])("%s renvoie vers la connexion si personne n'est connecté", (route) => {
            setup(route);
            expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
        });

        it.each(["/login", "/register"])("%s renvoie vers le profil si on est déjà connecté", (route) => {
            setup(route, ada);
            expect(screen.getByRole("heading", { name: "Mon profil" })).toBeInTheDocument();
        });
    });

    describe("parcours", () => {
        it("passe de la connexion à l'inscription et inversement", async () => {
            setup("/login");
            await userEvent.click(screen.getByRole("link", { name: "Créer un compte" }));
            expect(screen.getByRole("heading", { name: "Inscription" })).toBeInTheDocument();

            await userEvent.click(screen.getByRole("link", { name: "J'ai déjà un compte" }));
            expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
        });

        it("connexion -> profil -> déconnexion", async () => {
            setup("/login");
            await userEvent.type(screen.getByLabelText("Email"), "ada@eventhub.fr");
            await userEvent.type(screen.getByLabelText("Mot de passe"), "Motdepasse1!");
            await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

            expect(await screen.findByRole("heading", { name: "Mon profil" })).toBeInTheDocument();
            expect(screen.getByText("Bonjour Ada Lovelace !")).toBeInTheDocument();

            await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));
            expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
        });

        it("inscription -> profil avec les données saisies", async () => {
            setup("/register");
            await userEvent.type(screen.getByLabelText("Prénom"), "Grace");
            await userEvent.type(screen.getByLabelText("Nom"), "Hopper");
            await userEvent.type(screen.getByLabelText("Email"), "grace@eventhub.fr");
            await userEvent.type(screen.getByLabelText("Mot de passe"), "Cobol1959!abc");
            await userEvent.click(screen.getByRole("button", { name: "S'inscrire" }));

            expect(await screen.findByRole("heading", { name: "Mon profil" })).toBeInTheDocument();
            expect(screen.getByLabelText("Email")).toHaveValue("grace@eventhub.fr");
        });
    });
});
