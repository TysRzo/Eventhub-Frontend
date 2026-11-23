import { useState } from "react";
import { useAppDispatch } from "../../store/store";
import type { AuthModel } from "../auth.model";
import { isLoginFormSubmittable } from "../form.rules";
import { login } from "../usecases/login.usecase";

export function useLogin() {
    const dispatch = useAppDispatch();
    const [form, setForm] = useState<AuthModel.LoginForm>({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const canSubmit = isLoginFormSubmittable(form) && !loading;

    const updateField = (field: keyof AuthModel.LoginForm, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const submit = async () => {
        if (!canSubmit) return;
        setLoading(true);
        setError(null);
        const result = await dispatch(login(form));
        if (login.rejected.match(result)) setError(result.payload ?? "Une erreur inattendue est survenue");
        setLoading(false);
    };

    return { form, canSubmit, loading, error, updateField, submit };
}
