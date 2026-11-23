import type { AuthModel } from "../auth.model";
import {
    isEmailValid,
    isLoginFormSubmittable,
    isProfileFormSubmittable,
    isRegisterFormSubmittable,
} from "../form.rules";

const validRegisterForm: AuthModel.RegisterForm = {
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@eventhub.fr",
    password: "Motdepasse1!",
};

describe("isRegisterFormSubmittable", () => {
    it("accepte un formulaire complet et valide", () => {
        expect(isRegisterFormSubmittable(validRegisterForm)).toBe(true);
    });

    it.each(["firstName", "lastName", "email", "password"] as const)("refuse si « %s » est vide", (field) => {
        expect(isRegisterFormSubmittable({ ...validRegisterForm, [field]: "" })).toBe(false);
    });

    it("refuse un champ qui ne contient que des espaces", () => {
        expect(isRegisterFormSubmittable({ ...validRegisterForm, firstName: "   " })).toBe(false);
    });

    it("refuse un email invalide", () => {
        expect(isRegisterFormSubmittable({ ...validRegisterForm, email: "ada.eventhub.fr" })).toBe(false);
    });

    it("refuse un mot de passe qui ne respecte pas les critères", () => {
        expect(isRegisterFormSubmittable({ ...validRegisterForm, password: "motdepasse" })).toBe(false);
    });
});

describe("isLoginFormSubmittable", () => {
    it("accepte email + mot de passe remplis", () => {
        expect(isLoginFormSubmittable({ email: "ada@eventhub.fr", password: "x" })).toBe(true);
    });

    it.each([
        ["l'email", { email: "", password: "x" }],
        ["le mot de passe", { email: "ada@eventhub.fr", password: "" }],
    ])("refuse si %s est vide", (_, form) => {
        expect(isLoginFormSubmittable(form)).toBe(false);
    });
});

describe("isProfileFormSubmittable", () => {
    const user: AuthModel.User = { id: "1", firstName: "Ada", lastName: "Lovelace", email: "ada@eventhub.fr" };
    const { id: _id, ...unchanged } = user;

    it("refuse si rien n'a changé", () => {
        expect(isProfileFormSubmittable(unchanged, user)).toBe(false);
    });

    it("accepte une modification valide", () => {
        expect(isProfileFormSubmittable({ ...unchanged, firstName: "Grace" }, user)).toBe(true);
    });

    it("refuse un champ vidé", () => {
        expect(isProfileFormSubmittable({ ...unchanged, lastName: "" }, user)).toBe(false);
    });

    it("refuse un email invalide", () => {
        expect(isProfileFormSubmittable({ ...unchanged, email: "pas-un-email" }, user)).toBe(false);
    });
});

describe("isEmailValid", () => {
    it.each(["ada@eventhub.fr", "  ada@eventhub.fr  "])("accepte « %s »", (email) => {
        expect(isEmailValid(email)).toBe(true);
    });

    it.each(["", "ada", "ada@", "ada@eventhub", "a da@eventhub.fr"])("refuse « %s »", (email) => {
        expect(isEmailValid(email)).toBe(false);
    });
});
