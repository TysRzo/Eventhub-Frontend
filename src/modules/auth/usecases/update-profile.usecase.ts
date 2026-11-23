import { createAppAsyncThunk } from "../../store/create-app-thunk";
import type { AuthModel } from "../auth.model";
import { isEmailValid, isFilled } from "../form.rules";

export const updateProfile = createAppAsyncThunk(
    "auth/updateProfile",
    async (user: AuthModel.User, { extra, rejectWithValue }) => {
        const { id: _id, ...fields } = user;
        if (!Object.values(fields).every(isFilled) || !isEmailValid(user.email)) {
            return rejectWithValue("Le profil est invalide");
        }
        try {
            return await extra.profileGateway.updateProfile(user);
        } catch (error) {
            return rejectWithValue(error instanceof Error ? error.message : "Une erreur inattendue est survenue");
        }
    },
);
