import {
    PasswordPolicy,
    containsDigit,
    containsLowercase,
    containsOneOf,
    containsUppercase,
    minLength,
    passwordPolicy,
    type PasswordRule,
} from "../password.rules";

describe("passwordPolicy (la politique de l'application)", () => {
    it("renvoie les 5 critères dans l'ordre affiché à l'écran", () => {
        expect(passwordPolicy.evaluate("").map((c) => c.label)).toEqual([
            "12 caractères minimum",
            "minuscules",
            "majuscules",
            "chiffres",
            "caractères spéciaux (+=%#/*!?,.)",
        ]);
    });

    it("un mot de passe vide ne respecte aucun critère", () => {
        expect(passwordPolicy.evaluate("").every((c) => !c.valid)).toBe(true);
    });

    it("accepte un mot de passe qui respecte tous les critères", () => {
        expect(passwordPolicy.isValid("Motdepasse1!")).toBe(true);
    });

    it.each([
        ["trop court", "Motdepas1!"],
        ["sans minuscule", "MOTDEPASSE1!"],
        ["sans majuscule", "motdepasse1!"],
        ["sans chiffre", "Motdepasses!"],
        ["sans caractère spécial", "Motdepasse12"],
    ])("refuse un mot de passe %s", (_, password) => {
        expect(passwordPolicy.isValid(password)).toBe(false);
    });
});

describe("les règles, une par une", () => {
    describe("minLength(12)", () => {
        const rule = minLength(12);

        it("refuse 11 caractères", () => {
            expect(rule.check("Abcdefghi1!")).toBe(false);
        });

        it("accepte pile 12 caractères (cas limite)", () => {
            expect(rule.check("Abcdefghij1!")).toBe(true);
        });

        it("accepte plus de 12 caractères", () => {
            expect(rule.check("Abcdefghijklmnop1!")).toBe(true);
        });
    });

    it("containsLowercase", () => {
        expect(containsLowercase.check("ABC")).toBe(false);
        expect(containsLowercase.check("ABc")).toBe(true);
    });

    it("containsUppercase", () => {
        expect(containsUppercase.check("abc")).toBe(false);
        expect(containsUppercase.check("abC")).toBe(true);
    });

    it("containsDigit", () => {
        expect(containsDigit.check("abc")).toBe(false);
        expect(containsDigit.check("ab3")).toBe(true);
    });

    describe("containsOneOf(+=%#/*!?,.)", () => {
        const rule = containsOneOf("+=%#/*!?,.");

        it.each([..."+=%#/*!?,."])("accepte le caractère spécial « %s »", (char) => {
            expect(rule.check(`abc${char}`)).toBe(true);
        });

        it("n'accepte pas un caractère spécial hors de la liste", () => {
            expect(rule.check("abc@_-")).toBe(false);
        });
    });
});

describe("PasswordPolicy est ouverte à l'extension", () => {
    const noSpace: PasswordRule = {
        id: "no-space",
        label: "aucun espace",
        check: (password) => !password.includes(" "),
    };

    it("accepte une nouvelle règle simplement ajoutée à la liste", () => {
        const policy = new PasswordPolicy([minLength(4), noSpace]);
        expect(policy.evaluate("ab cd")).toEqual([
            { id: "length", label: "4 caractères minimum", valid: true },
            { id: "no-space", label: "aucun espace", valid: false },
        ]);
        expect(policy.isValid("ab cd")).toBe(false);
        expect(policy.isValid("abcd")).toBe(true);
    });

    it("une politique sans règle accepte tout", () => {
        expect(new PasswordPolicy([]).isValid("")).toBe(true);
    });
});

describe("contrat de PasswordRule", () => {
    const rules: PasswordRule[] = [minLength(12), containsLowercase, containsUppercase, containsDigit, containsOneOf("+=%#/*!?,.")];
    const passwords = ["", " ", "Motdepasse1!", "🙂🙂🙂", "a".repeat(1000)];

    it.each(rules.map((rule) => [rule.id, rule] as const))(
        "la règle « %s » renvoie toujours un booléen sans lever d'exception",
        (_, rule) => {
            for (const password of passwords) {
                expect(() => rule.check(password)).not.toThrow();
                expect(typeof rule.check(password)).toBe("boolean");
            }
        },
    );
});
