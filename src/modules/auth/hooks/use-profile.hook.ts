import { useState } from "react";
import { useAppDispatch } from "../../store/store";
import type { AuthModel } from "../auth.model";
import { isProfileFormSubmittable } from "../form.rules";
import { loggedOut } from "../auth.slice";
import { updateProfile } from "../usecases/update-profile.usecase";

export function useProfile(user: AuthModel.User) {
    const dispatch = useAppDispatch();
    const [form, setForm] = useState<AuthModel.ProfileForm>({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [saved, setSaved] = useState(false);

    const canSubmit = isProfileFormSubmittable(form, user) && !loading;

    const updateField = (field: keyof AuthModel.ProfileForm, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        setSaved(false);
    };

    const submit = async () => {
        if (!canSubmit) return;
        setLoading(true);
        setError(null);
        const result = await dispatch(updateProfile({ id: user.id, ...form }));
        if (updateProfile.rejected.match(result)) {
            setError(result.payload ?? "Une erreur inattendue est survenue");
        } else {
            setSaved(true);
        }
        setLoading(false);
    };

    const logout = () => dispatch(loggedOut());

    return { form, canSubmit, loading, error, saved, updateField, submit, logout };
}
