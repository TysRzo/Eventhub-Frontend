import { render, screen } from "@testing-library/react";
import { PasswordCriteria } from "../components/PasswordCriteria";
import { passwordPolicy } from "../password.rules";

describe("PasswordCriteria", () => {
    const setup = (password: string) => {
        render(<PasswordCriteria criteria={passwordPolicy.evaluate(password)} />);
    };

    it("affiche le titre et les 5 critères", () => {
        setup("");
        expect(screen.getByText("Votre mot de passe doit être composé de :")).toBeInTheDocument();
        expect(screen.getAllByRole("listitem")).toHaveLength(5);
    });

    it("affiche une croix pour chaque critère non respecté", () => {
        setup("");
        expect(screen.getByText("✗ 12 caractères minimum")).toBeInTheDocument();
        expect(screen.getByText("✗ minuscules")).toBeInTheDocument();
        expect(screen.getByText("✗ majuscules")).toBeInTheDocument();
        expect(screen.getByText("✗ chiffres")).toBeInTheDocument();
        expect(screen.getByText("✗ caractères spéciaux (+=%#/*!?,.)")).toBeInTheDocument();
    });

    it("coche uniquement les critères respectés", () => {
        setup("abc1");
        expect(screen.getByText("✓ minuscules")).toBeInTheDocument();
        expect(screen.getByText("✓ chiffres")).toBeInTheDocument();
        expect(screen.getByText("✗ majuscules")).toBeInTheDocument();
        expect(screen.getByText("✗ 12 caractères minimum")).toBeInTheDocument();
        expect(screen.getByText("✗ caractères spéciaux (+=%#/*!?,.)")).toBeInTheDocument();
    });
});
