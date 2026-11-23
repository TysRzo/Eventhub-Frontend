import type { AuthModel } from "./auth.model";
import { passwordPolicy } from "./password.rules";

export function isFilled(value: string): boolean {
    return value.trim() !== "";
}

export function isEmailValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isLoginFormSubmittable(form: AuthModel.LoginForm): boolean {
    return isFilled(form.email) && isFilled(form.password);
}

export function isRegisterFormSubmittable(form: AuthModel.RegisterForm): boolean {
    const allFilled = Object.values(form).every(isFilled);
    return allFilled && isEmailValid(form.email) && passwordPolicy.isValid(form.password);
}

export function isProfileFormSubmittable(form: AuthModel.ProfileForm, user: AuthModel.User): boolean {
    const allFilled = Object.values(form).every(isFilled);
    const hasChanged =
        form.firstName !== user.firstName || form.lastName !== user.lastName || form.email !== user.email;
    return allFilled && isEmailValid(form.email) && hasChanged;
}
