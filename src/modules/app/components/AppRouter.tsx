import { Navigate, Outlet, Route, Routes } from "react-router";
import { selectCurrentUser } from "../../auth/auth.slice";
import { LoginPage } from "../../auth/components/LoginPage";
import { ProfilePage } from "../../auth/components/ProfilePage";
import { RegisterPage } from "../../auth/components/RegisterPage";
import { useAppSelector } from "../../store/store";

export const AppRouter = () => (
    <Routes>
        <Route element={<GuestOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<RequireAuth />}>
            <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<Navigate to="/profile" replace />} />
    </Routes>
);

const GuestOnly = () => {
    const user = useAppSelector(selectCurrentUser);
    return user ? <Navigate to="/profile" replace /> : <Outlet />;
};

const RequireAuth = () => {
    const user = useAppSelector(selectCurrentUser);
    return user ? <Outlet /> : <Navigate to="/login" replace />;
};
