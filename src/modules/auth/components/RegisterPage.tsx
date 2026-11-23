import { Alert, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { Link } from "react-router";
import { useRegister } from "../hooks/use-register.hook";
import { PasswordCriteria } from "./PasswordCriteria";

export const RegisterPage = () => {
    const presenter = useRegister();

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
                <Typography variant="h5" component="h1">Inscription</Typography>

                {presenter.error && <Alert severity="error">{presenter.error}</Alert>}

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
                <TextField
                    label="Mot de passe"
                    type="password"
                    autoComplete="new-password"
                    value={presenter.form.password}
                    onChange={(e) => presenter.updateField("password", e.target.value)}
                />

                <PasswordCriteria criteria={presenter.passwordCriteria} />

                <Button type="submit" variant="contained" disabled={!presenter.canSubmit} loading={presenter.loading}>
                    S'inscrire
                </Button>
                <Button component={Link} to="/login">
                    J'ai déjà un compte
                </Button>
            </Stack>
        </Paper>
    );
};
