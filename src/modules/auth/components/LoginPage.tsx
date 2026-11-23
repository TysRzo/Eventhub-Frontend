import { Alert, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link } from "react-router";
import { useLogin } from "../hooks/use-login.hook";

export const LoginPage = () => {
    const presenter = useLogin();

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
                <Typography variant="h5" component="h1">Connexion</Typography>

                {presenter.error && <Alert severity="error">{presenter.error}</Alert>}

                <TextField
                    label="Email"
                    type="email"
                    autoComplete="email"
                    value={presenter.form.email}
                    onChange={(e) => presenter.updateField("email", e.target.value)}
                />
                <TextField
                    label="Mot de passe"
                    type="password"
                    autoComplete="current-password"
                    value={presenter.form.password}
                    onChange={(e) => presenter.updateField("password", e.target.value)}
                />

                <Button type="submit" variant="contained" disabled={!presenter.canSubmit} loading={presenter.loading}>
                    Se connecter
                </Button>
                <Button component={Link} to="/register">
                    Créer un compte
                </Button>
            </Stack>
        </Paper>
    );
};
