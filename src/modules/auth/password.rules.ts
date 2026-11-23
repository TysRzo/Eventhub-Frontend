export interface PasswordRule {
    readonly id: string;
    readonly label: string;
    check(password: string): boolean;
}

export type PasswordCriterion = {
    id: string;
    label: string;
    valid: boolean;
};

export class PasswordPolicy {
    private readonly rules: readonly PasswordRule[];

    constructor(rules: PasswordRule[]) {
        this.rules = rules;
    }

    evaluate(password: string): PasswordCriterion[] {
        return this.rules.map((rule) => ({ id: rule.id, label: rule.label, valid: rule.check(password) }));
    }

    isValid(password: string): boolean {
        return this.rules.every((rule) => rule.check(password));
    }
}

export const minLength = (length: number): PasswordRule => ({
    id: "length",
    label: `${length} caractères minimum`,
    check: (password) => password.length >= length,
});

export const containsLowercase: PasswordRule = {
    id: "lowercase",
    label: "minuscules",
    check: (password) => /[a-z]/.test(password),
};

export const containsUppercase: PasswordRule = {
    id: "uppercase",
    label: "majuscules",
    check: (password) => /[A-Z]/.test(password),
};

export const containsDigit: PasswordRule = {
    id: "digit",
    label: "chiffres",
    check: (password) => /[0-9]/.test(password),
};

export const containsOneOf = (characters: string): PasswordRule => ({
    id: "special",
    label: `caractères spéciaux (${characters})`,
    check: (password) => [...characters].some((char) => password.includes(char)),
});

export const PASSWORD_MIN_LENGTH = 12;
export const SPECIAL_CHARACTERS = "+=%#/*!?,.";

export const passwordPolicy = new PasswordPolicy([
    minLength(PASSWORD_MIN_LENGTH),
    containsLowercase,
    containsUppercase,
    containsDigit,
    containsOneOf(SPECIAL_CHARACTERS),
]);
