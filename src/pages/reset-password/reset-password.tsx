import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  TextField,
  Typography,
} from "@mui/material";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [loadingToken, setLoadingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // pega token da URL
  const token = new URLSearchParams(window.location.search).get("token");

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        Swal.fire({
          icon: "error",
          title: "Token inválido",
          text: "O link de redefinição está incompleto.",
          confirmButtonColor: '#1a2852',
          width: '450px'
        });
        navigate("/login");
        return;
      }

      try {
        const res = await fetch(`http://localhost:3000/auth/validate-token/${token}`);

        const data = await res.json();

        if (data.success) {
          setTokenValid(true);
        } else {
          Swal.fire({
            icon: "error",
            title: "Token inválido ou expirado",
            text: "Solicite uma nova recuperação de senha.",
          });
          navigate("/login");
        }
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Erro ao validar token",
          text: "Por favor, tente novamente.",
        });
        navigate("/login");
      }

      setLoadingToken(false);
    }

    validateToken();
  }, [token, navigate]);

  async function handleReset() {
    if (password.length < 6) {
      return Swal.fire({
        icon: "warning",
        title: "Senha muito curta",
        text: "A senha deve ter pelo menos 6 caracteres.",
      });
    }

    if (password !== confirm) {
      return Swal.fire({
        icon: "warning",
        title: "Senhas diferentes",
        text: "As senhas digitadas não são iguais.",
      });
    }

    try {
      const res = await fetch("http://localhost:3000/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          password,
        }),
      });

      const data = await res.json();

      if (data.success) {
        Swal.fire({
          icon: "success",
          title: "Senha redefinida!",
          text: "Agora você já pode fazer login com a nova senha.",
        });

        navigate("/login");
      } else {
        Swal.fire({
          icon: "error",
          title: "Erro",
          text: data.message || "Não foi possível redefinir a senha.",
        });
      }
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Erro no servidor",
        text: "Por favor, tente novamente mais tarde.",
      });
    }
  }

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#f5f6fa",
      }}
    >
      <Card sx={{ width: 380, padding: 2 }}>
        <CardContent>
          <Typography variant="h5" textAlign="center" mb={2}>
            Redefinir Senha
          </Typography>

          {loadingToken ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : tokenValid ? (
            <>
              <TextField
                label="Nova Senha"
                type="password"
                fullWidth
                margin="normal"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <TextField
                label="Confirmar Senha"
                type="password"
                fullWidth
                margin="normal"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
              />

              <Button
                variant="contained"
                fullWidth
                sx={{ mt: 2 }}
                onClick={handleReset}
              >
                Redefinir Senha
              </Button>
            </>
          ) : null}
        </CardContent>
      </Card>
    </Box>
  );
}