import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ProfileGateway } from "../auth.gateways";
import type { AuthModel } from "../auth.model";
import { ProfilePage } from "../components/ProfilePage";
import { renderWithStore } from "../../testing/render-with-store";

describe("ProfilePage", () => {
    const ada: AuthModel.User = { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr" };

    const profileGateway = { updateProfile: vi.fn<ProfileGateway["updateProfile"]>() } satisfies ProfileGateway;

    beforeEach(() => {
        vi.clearAllMocks();
        profileGateway.updateProfile.mockImplementation(async (user) => user);
    });

    const setup = (user: AuthModel.User | null = ada) =>
        renderWithStore(<ProfilePage />, { dependencies: { profileGateway }, initialState: { auth: { user } } });

    const saveButton = () => screen.getByRole("button", { name: "Enregistrer" });

    it("n'affiche rien si personne n'est connecté", () => {
        setup(null);
        expect(screen.queryByRole("heading", { name: "Mon profil" })).not.toBeInTheDocument();
    });

    it("affiche les informations de l'utilisateur connecté", () => {
        setup();
        expect(screen.getByRole("heading", { name: "Mon profil" })).toBeInTheDocument();
        expect(screen.getByText("Bonjour Ada Lovelace !")).toBeInTheDocument();
        expect(screen.getByLabelText("Prénom")).toHaveValue("Ada");
        expect(screen.getByLabelText("Nom")).toHaveValue("Lovelace");
        expect(screen.getByLabelText("Email")).toHaveValue("ada@eventhub.fr");
    });

    it("désactive « Enregistrer » tant que rien n'a changé", () => {
        setup();
        expect(saveButton()).toBeDisabled();
    });

    it("active « Enregistrer » après une modification", async () => {
        setup();
        await userEvent.type(screen.getByLabelText("Prénom"), "!");
        expect(saveButton()).toBeEnabled();
    });

    it("désactive « Enregistrer » si un champ est vidé", async () => {
        setup();
        await userEvent.clear(screen.getByLabelText("Nom"));
        expect(saveButton()).toBeDisabled();
    });

    it("met à jour le profil : appel gateway, message de succès et store à jour", async () => {
        const { store } = setup();

        await userEvent.clear(screen.getByLabelText("Prénom"));
        await userEvent.type(screen.getByLabelText("Prénom"), "Augusta");
        await userEvent.clear(screen.getByLabelText("Email"));
        await userEvent.type(screen.getByLabelText("Email"), "augusta@eventhub.fr");
        await userEvent.click(saveButton());

        expect(profileGateway.updateProfile).toHaveBeenCalledWith({
            id: "1",
            firstName: "Augusta",
            lastName: "Lovelace",
            email: "augusta@eventhub.fr",
        });
        expect(await screen.findByText("Profil mis à jour")).toBeInTheDocument();
        expect(screen.getByText("Bonjour Augusta Lovelace !")).toBeInTheDocument();
        expect(store.getState().auth.user).toEqual({ ...ada, firstName: "Augusta", email: "augusta@eventhub.fr" });
        expect(saveButton()).toBeDisabled();
    });

    it("cache le message de succès dès qu'on modifie à nouveau", async () => {
        setup();
        await userEvent.type(screen.getByLabelText("Nom"), "-King");
        await userEvent.click(saveButton());
        expect(await screen.findByText("Profil mis à jour")).toBeInTheDocument();

        await userEvent.type(screen.getByLabelText("Nom"), "!");
        expect(screen.queryByText("Profil mis à jour")).not.toBeInTheDocument();
    });

    it("affiche l'erreur et garde l'ancien profil si la gateway refuse", async () => {
        profileGateway.updateProfile.mockRejectedValue(new Error("Cet email est déjà utilisé"));
        const { store } = setup();

        await userEvent.clear(screen.getByLabelText("Email"));
        await userEvent.type(screen.getByLabelText("Email"), "grace@eventhub.fr");
        await userEvent.click(saveButton());

        expect(await screen.findByRole("alert")).toHaveTextContent("Cet email est déjà utilisé");
        expect(screen.queryByText("Profil mis à jour")).not.toBeInTheDocument();
        expect(store.getState().auth.user).toEqual(ada);
    });

    it("déconnecte l'utilisateur", async () => {
        const { store } = setup();
        await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));
        expect(store.getState().auth.user).toBeNull();
        expect(screen.queryByRole("heading", { name: "Mon profil" })).not.toBeInTheDocument();
    });
});
