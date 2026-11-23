import { createSlice } from "@reduxjs/toolkit";
import type { AuthModel } from "./auth.model";
import { login } from "./usecases/login.usecase";
import { register } from "./usecases/register.usecase";
import { updateProfile } from "./usecases/update-profile.usecase";
import type { AppState } from "../store/store";

export type AuthState = {
    user: AuthModel.User | null;
};

export const initialAuthState: AuthState = { user: null };

export const authSlice = createSlice({
    name: "auth",
    initialState: initialAuthState,
    reducers: {
        loggedOut: () => initialAuthState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(login.fulfilled, (state, action) => {
                state.user = action.payload;
            })
            .addCase(register.fulfilled, (state, action) => {
                state.user = action.payload;
            })
            .addCase(updateProfile.fulfilled, (state, action) => {
                state.user = action.payload;
            });
    },
});

export const authReducer = authSlice.reducer;
export const { loggedOut } = authSlice.actions;

export const selectCurrentUser = (state: AppState) => state.auth.user;
