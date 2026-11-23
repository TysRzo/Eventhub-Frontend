import { Box, Typography } from "@mui/material";
import type { PasswordCriterion } from "../password.rules";

export const PasswordCriteria = ({ criteria }: { criteria: PasswordCriterion[] }) => (
    <Box sx={{ bgcolor: "#fde9a8", borderRadius: 2, px: 2, py: 1.5 }}>
        <Typography variant="body2" sx={{ fontStyle: "italic", fontWeight: 500 }}>
            Votre mot de passe doit être composé de :
        </Typography>
        <Box component="ul" aria-label="Critères du mot de passe" sx={{ listStyle: "none", m: 0, p: 0 }}>
            {criteria.map((criterion) => (
                <Box
                    component="li"
                    key={criterion.id}
                    sx={{
                        fontStyle: "italic",
                        fontWeight: 700,
                        color: criterion.valid ? "success.dark" : "error.main",
                    }}
                >
                    {criterion.valid ? "✓" : "✗"} {criterion.label}
                </Box>
            ))}
        </Box>
    </Box>
);
