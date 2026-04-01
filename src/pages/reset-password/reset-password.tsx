import { useEffect, useState } from "react";
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
  Container,
  Paper
} from "@mui/material";
import Swal from "sweetalert2";
import api from "../../services/api";
import Logo from '../../assets/Logo/logoUni.png';
import { useNavigate } from "react-router-dom";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [loadingToken, setLoadingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const token = new URLSearchParams(window.location.search).get("token");

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        Swal.fire({
          icon: "error",
          title: "Token inválido",
          text: "O link de redefinição está incompleto.",
          confirmButtonColor: "#1a2852",
        });
        navigate("/login");
        return;
      }

      try {
        const { data } = await api.get(`/validate-token/${token}`);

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
      const { data } = await api.post("/reset-password", {
        token,
        password,
      });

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
    } catch {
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
        width: "100vw",
        height: "100vh",
        bgcolor: "#1a2852",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Container maxWidth="xs">
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            borderRadius: 2,
            bgcolor: "white",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Box>
          <img src={Logo} alt="Logo da Uni" style={{ display: 'flex', margin: '0 auto' }}/>
          <Typography variant="h5" textAlign="center" mb={2}>
            Redefinir Senha
          </Typography>
          </Box>

          {loadingToken ? (
            <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
              <CircularProgress />
            </Box>
          ) : tokenValid ? (

            <Box
            sx={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
            >
              
              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Nova senha *
                </Typography>

                <TextField
                  fullWidth
                  type="password"
                  size="small"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1,
                    },
                  }}
                />
              </Box>

              <Box>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                  Confirmar senha *
                </Typography>

                <TextField
                  fullWidth
                  type="password"
                  size="small"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 1,
                    },
                  }}
                />
              </Box>

              <Button
                variant="contained"
                onClick={handleReset}
                disabled={!password || !confirm}
                sx={{
                  mt: 1,
                  bgcolor: "#1a2852",
                  "&:hover": {
                    bgcolor: "#141e3d",
                  },
                  width: "100%",
                  borderRadius: 1,
                  py: 1,
                  textTransform: "uppercase",
                  opacity: !password || !confirm ? 0.5 : 1,
                  cursor: !password || !confirm ? "not-allowed" : "pointer",
                }}
              >
                REDEFINIR SENHA
              </Button>
            </Box>
          ) : null}
        </Paper>
      </Container>
    </Box>
  );
}