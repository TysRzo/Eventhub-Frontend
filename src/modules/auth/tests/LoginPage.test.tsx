import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { LoginGateway } from "../auth.gateways";
import type { AuthModel } from "../auth.model";
import { LoginPage } from "../components/LoginPage";
import { renderWithStore } from "../../testing/render-with-store";

describe("LoginPage", () => {
    const ada: AuthModel.User = { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr" };

    const loginGateway = { login: vi.fn<LoginGateway["login"]>() } satisfies LoginGateway;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    const setup = () => renderWithStore(<LoginPage />, { dependencies: { loginGateway } });

    const fillForm = async (email: string, password: string) => {
        await userEvent.type(screen.getByLabelText("Email"), email);
        await userEvent.type(screen.getByLabelText("Mot de passe"), password);
    };

    it("affiche le titre, les champs et le bouton", () => {
        setup();
        expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
        expect(screen.getByLabelText("Email")).toBeInTheDocument();
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("type", "password");
        expect(screen.getByRole("button", { name: "Se connecter" })).toBeInTheDocument();
    });

    it("désactive le bouton tant que les champs sont vides", async () => {
        setup();
        const button = screen.getByRole("button", { name: "Se connecter" });
        expect(button).toBeDisabled();

        await userEvent.type(screen.getByLabelText("Email"), "ada@eventhub.fr");
        expect(button).toBeDisabled();

        await userEvent.type(screen.getByLabelText("Mot de passe"), "Motdepasse1!");
        expect(button).toBeEnabled();
    });

    it("appelle la gateway avec l'email et le mot de passe", async () => {
        loginGateway.login.mockResolvedValue(ada);
        const { store } = setup();
        await fillForm("ada@eventhub.fr", "Motdepasse1!");
        await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

        expect(loginGateway.login).toHaveBeenCalledWith({ email: "ada@eventhub.fr", password: "Motdepasse1!" });
        expect(await screen.findByRole("button", { name: "Se connecter" })).toBeEnabled();
        expect(store.getState().auth.user).toEqual(ada);
    });

    it("affiche l'erreur renvoyée par la gateway", async () => {
        loginGateway.login.mockRejectedValue(new Error("Email ou mot de passe incorrect"));
        const { store } = setup();
        await fillForm("ada@eventhub.fr", "mauvais");
        await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));

        expect(await screen.findByRole("alert")).toHaveTextContent("Email ou mot de passe incorrect");
        expect(store.getState().auth.user).toBeNull();
    });

    it("n'affiche aucune erreur au départ", () => {
        setup();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("propose un lien vers l'inscription", () => {
        setup();
        expect(screen.getByRole("link", { name: "Créer un compte" })).toHaveAttribute("href", "/register");
    });
});
