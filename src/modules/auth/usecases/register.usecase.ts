import { createAppAsyncThunk } from "../../store/create-app-thunk";
import type { AuthModel } from "../auth.model";
import { isRegisterFormSubmittable } from "../form.rules";

export const register = createAppAsyncThunk(
    "auth/register",
    async (form: AuthModel.RegisterForm, { extra, rejectWithValue }) => {
        if (!isRegisterFormSubmittable(form)) return rejectWithValue("Le formulaire d'inscription est invalide");
        try {
            return await extra.registerGateway.register(form);
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : "Une erreur inattendue est survenue");
        }
    },
);
