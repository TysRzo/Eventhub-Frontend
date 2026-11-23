import { useState } from "react";
import { useAppDispatch } from "../../store/store";
import type { AuthModel } from "../auth.model";
import { isRegisterFormSubmittable } from "../form.rules";
import { passwordPolicy } from "../password.rules";
import { register } from "../usecases/register.usecase";

export const emptyRegisterForm: AuthModel.RegisterForm = { firstName: "", lastName: "", email: "", password: "" };

export function useRegister() {
    const dispatch = useAppDispatch();
    const [form, setForm] = useState<AuthModel.RegisterForm>(emptyRegisterForm);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const passwordCriteria = passwordPolicy.evaluate(form.password);
    const canSubmit = isRegisterFormSubmittable(form) && !loading;

    const updateField = (field: keyof AuthModel.RegisterForm, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const submit = async () => {
        if (!canSubmit) return;
        setLoading(true);
        setError(null);
        const result = await dispatch(register(form));
        if (register.rejected.match(result)) setError(result.payload ?? "Une erreur inattendue est survenue");
        setLoading(false);
    };

    return { form, passwordCriteria, canSubmit, loading, error, updateField, submit };
}
