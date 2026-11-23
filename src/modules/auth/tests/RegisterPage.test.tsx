import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { RegisterGateway } from "../auth.gateways";
import type { AuthModel } from "../auth.model";
import { RegisterPage } from "../components/RegisterPage";
import { renderWithStore } from "../../testing/render-with-store";

describe("RegisterPage", () => {
    const registerGateway = { register: vi.fn<RegisterGateway["register"]>() } satisfies RegisterGateway;

    const validForm: AuthModel.RegisterForm = {
        firstName: "Grace",
        lastName: "Hopper",
        email: "grace@eventhub.fr",
        password: "Cobol1959!abc",
    };

    const labels: Record<keyof AuthModel.RegisterForm, string> = {
        firstName: "Prénom",
        lastName: "Nom",
        email: "Email",
        password: "Mot de passe",
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    const setup = () => renderWithStore(<RegisterPage />, { dependencies: { registerGateway } });

    const fillForm = async (form: Partial<AuthModel.RegisterForm>) => {
        for (const [field, value] of Object.entries(form) as [keyof AuthModel.RegisterForm, string][]) {
            if (value) await userEvent.type(screen.getByLabelText(labels[field]), value);
        }
    };

    const submitButton = () => screen.getByRole("button", { name: "S'inscrire" });

    it("affiche le titre et les 4 champs", () => {
        setup();
        expect(screen.getByRole("heading", { name: "Inscription" })).toBeInTheDocument();
        expect(screen.getByLabelText("Prénom")).toBeInTheDocument();
        expect(screen.getByLabelText("Nom")).toBeInTheDocument();
        expect(screen.getByLabelText("Email")).toBeInTheDocument();
        expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("type", "password");
    });

    describe("champs obligatoires", () => {
        it("désactive le bouton quand le formulaire est vide", () => {
            setup();
            expect(submitButton()).toBeDisabled();
        });

        it.each(["firstName", "lastName", "email", "password"] as const)(
            "désactive le bouton s'il manque « %s »",
            async (missing) => {
                setup();
                await fillForm({ ...validForm, [missing]: "" });
                expect(submitButton()).toBeDisabled();
            },
        );

        it("active le bouton quand tout est rempli correctement", async () => {
            setup();
            await fillForm(validForm);
            expect(submitButton()).toBeEnabled();
        });

        it("ne soumet pas avec la touche Entrée si un champ manque", async () => {
            setup();
            await fillForm({ ...validForm, lastName: "" });
            await userEvent.type(screen.getByLabelText("Mot de passe"), "{Enter}");
            expect(registerGateway.register).not.toHaveBeenCalled();
        });

        it("redésactive le bouton si on vide un champ", async () => {
            setup();
            await fillForm(validForm);
            await userEvent.clear(screen.getByLabelText("Prénom"));
            expect(submitButton()).toBeDisabled();
        });
    });

    describe("critères du mot de passe", () => {
        it("affiche tous les critères non respectés au départ", () => {
            setup();
            expect(screen.getByText("Votre mot de passe doit être composé de :")).toBeInTheDocument();
            expect(screen.getByText("✗ 12 caractères minimum")).toBeInTheDocument();
            expect(screen.getByText("✗ minuscules")).toBeInTheDocument();
            expect(screen.getByText("✗ majuscules")).toBeInTheDocument();
            expect(screen.getByText("✗ chiffres")).toBeInTheDocument();
            expect(screen.getByText("✗ caractères spéciaux (+=%#/*!?,.)")).toBeInTheDocument();
        });

        it("coche les critères au fur et à mesure de la saisie", async () => {
            setup();
            const password = screen.getByLabelText("Mot de passe");

            await userEvent.type(password, "a");
            expect(screen.getByText("✓ minuscules")).toBeInTheDocument();
            expect(screen.getByText("✗ majuscules")).toBeInTheDocument();

            await userEvent.type(password, "B3!");
            expect(screen.getByText("✓ majuscules")).toBeInTheDocument();
            expect(screen.getByText("✓ chiffres")).toBeInTheDocument();
            expect(screen.getByText("✓ caractères spéciaux (+=%#/*!?,.)")).toBeInTheDocument();
            expect(screen.getByText("✗ 12 caractères minimum")).toBeInTheDocument();

            await userEvent.type(password, "cdefghij");
            expect(screen.getByText("✓ 12 caractères minimum")).toBeInTheDocument();
        });

        it.each([
            ["trop court", "Cobol1959!"],
            ["sans minuscule", "COBOL1959!ABC"],
            ["sans majuscule", "cobol1959!abc"],
            ["sans chiffre", "Cobolcobol!abc"],
            ["sans caractère spécial", "Cobol1959abcd"],
        ])("désactive le bouton avec un mot de passe %s", async (_, password) => {
            setup();
            await fillForm({ ...validForm, password });
            expect(submitButton()).toBeDisabled();
        });
    });

    describe("soumission", () => {
        it("appelle la gateway avec les données saisies et connecte l'utilisateur", async () => {
            const grace: AuthModel.User = { id: "42", firstName: "Grace", lastName: "Hopper", email: "grace@eventhub.fr" };
            registerGateway.register.mockResolvedValue(grace);
            const { store } = setup();

            await fillForm(validForm);
            await userEvent.click(submitButton());

            expect(registerGateway.register).toHaveBeenCalledWith(validForm);
            expect(await screen.findByRole("button", { name: "S'inscrire" })).toBeEnabled();
            expect(store.getState().auth.user).toEqual(grace);
        });

        it("affiche l'erreur si l'email est déjà utilisé", async () => {
            registerGateway.register.mockRejectedValue(new Error("Cet email est déjà utilisé"));
            const { store } = setup();

            await fillForm(validForm);
            await userEvent.click(submitButton());

            expect(await screen.findByRole("alert")).toHaveTextContent("Cet email est déjà utilisé");
            expect(store.getState().auth.user).toBeNull();
        });
    });

    it("propose un lien vers la connexion", () => {
        setup();
        expect(screen.getByRole("link", { name: "J'ai déjà un compte" })).toHaveAttribute("href", "/login");
    });
});
