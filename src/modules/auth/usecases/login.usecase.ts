import { createAppAsyncThunk } from "../../store/create-app-thunk";
import type { AuthModel } from "../auth.model";
import { isLoginFormSubmittable } from "../form.rules";

export const login = createAppAsyncThunk(
    "auth/login",
    async (form: AuthModel.LoginForm, { extra, rejectWithValue }) => {
        if (!isLoginFormSubmittable(form)) return rejectWithValue("Veuillez remplir tous les champs");
        try {
            return await extra.loginGateway.login(form);
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : "Une erreur inattendue est survenue");
        }
    },
);
