import { Alert, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { useAppSelector } from "../../store/store";
import type { AuthModel } from "../auth.model";
import { selectCurrentUser } from "../auth.slice";
import { useProfile } from "../hooks/use-profile.hook";

export const ProfilePage = () => {
    const user = useAppSelector(selectCurrentUser);
    if (!user) return null;
    return <ProfileForm key={user.id} user={user} />;
};

const ProfileForm = ({ user }: { user: AuthModel.User }) => {
    const presenter = useProfile(user);

    return (
        <Paper sx={{ maxWidth: 440, mx: "auto", p: 4 }}>
            <Stack
                component="form"
                noValidate
                spacing={2}
                onSubmit={(e) => {
                    e.preventDefault();
                    void presenter.submit();
                }}
            >
                <Typography variant="h5" component="h1">Mon profil</Typography>
                <Typography color="text.secondary">
                    Bonjour {user.firstName} {user.lastName} !
                </Typography>

                {presenter.error && <Alert severity="error">{presenter.error}</Alert>}
                {presenter.saved && <Alert severity="success">Profil mis à jour</Alert>}

                <TextField
                    label="Prénom"
                    autoComplete="given-name"
                    value={presenter.form.firstName}
                    onChange={(e) => presenter.updateField("firstName", e.target.value)}
                />
                <TextField
                    label="Nom"
                    autoComplete="family-name"
                    value={presenter.form.lastName}
                    onChange={(e) => presenter.updateField("lastName", e.target.value)}
                />
                <TextField
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={presenter.form.email}
                    onChange={(e) => presenter.updateField("email", e.target.value)}
                />

                <Button type="submit" variant="contained" disabled={!presenter.canSubmit} loading={presenter.loading}>
                    Enregistrer
                </Button>
                <Button type="button" color="error" onClick={presenter.logout}>
                    Se déconnecter
                </Button>
            </Stack>
        </Paper>
    );
};
