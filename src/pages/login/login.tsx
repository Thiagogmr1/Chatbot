/*
| > Autor dos Comentários: Luís Gustavo Mendonça Paiva - FTT
| > Data dos Comentários: 25/08/2025
|
|                       =========================================================
|                       ||             LOGIN - PÁGINA DE LOGIN                 ||
|                       =========================================================
|
| 1. O QUE É ESSE ARQUIVO?
| > R.: Esse arquivo é o componente de página React que representa a tela de login.
|
| 
| 2. PARA QUE SERVE ESSE ARQUIVO?
| > R.: Esse arquivo serve para autenticar usuários recebendo o e-mail e senha, fazendo requisição para o backend, redirecionando o usuário para a dashboard se o login for bem-sucedido e exibe mensagem de erro se o login falhar.
|
|                       =========================================================
|                       ||      IMPORTAÇÕES DE BIBLIOTECAS E COMPONENTES       ||
|                       =========================================================
*/

// >> INSTRUÇÃO DA DIRETIVA ESPECIAL "use client" <<
'use client'
// | O Next.js 13+ usa por padrão Server Components, que são renderizados no servidor. 
// | Sendo assim, é necessário o uso do comando "use client", o qual transforma o arquivo em um Client Component (que é renderizado no navegador do usuário).
// | Isso permite o uso de hooks de estado/efeito, de APIs e a manipulação de estados e eventos do usuário.


// >> IMPORTAÇÃO DE BIBLIOTECAS E COMPONENTES <<
import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Link, 
  Box, 
  Container, 
  Paper, 
  Typography
} from '@mui/material';
import api from '../../services/api';
import { useNavigate } from "react-router-dom";
import Logo from '../../assets/Logo/logoUni.png';
import Swal from 'sweetalert2';
import useAuth from '../../hooks/useAuth';
import { logger } from '../../utils/Logger/logger';

function LoginPage() {
  const [email, setEmail] = useState(""); // Estado que armazena o e-mail digitado
  const [password, setPassword] = useState(""); // Estado que armazena a senha digitada
  const navigate = useNavigate(); // Hook do React Router para navegação programática
  const { setAuth } = useAuth(); // Hook de autenticação para atualizar o estado de autenticação global

  // Função para tratar o esquecimento de senha: exibe um pop-up solicitando o e-mail, envia a solicitação ao backend e mostra mensagens de sucesso ou erro conforme a resposta.
  const handleForgotPassword = async () => {
    const { value: emailForgot } = await Swal.fire({
      title: 'Redefinir senha',
      input: 'email',
      inputLabel: 'Digite o e-mail associado à sua conta',
      inputPlaceholder: 'exemplo@dominio.com',
      confirmButtonText: 'Enviar link',
      confirmButtonColor: '#1a2852',
      showCancelButton: true,
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) return 'Por favor, insira seu e-mail.';
        return null;
      },
    });
  
    if (!emailForgot) return;
  
    try {
      const response = await api.post("/forgot-password", { email: emailForgot });
      const data = response.data;
  
      if (data.success) {
        await Swal.fire({
          icon: 'success',
          title: 'E-mail enviado!',
          text: data.message || 'Verifique sua caixa de entrada para redefinir sua senha.',
          confirmButtonColor: '#1a2852',
          iconColor: 'rgb(16, 37, 83)',
          width: '450px'
        });
      } else {
        await Swal.fire({
          icon: 'error',
          title: 'Erro!',
          text: data.message || 'Não foi possível enviar o e-mail. Verifique o endereço e tente novamente.',
          confirmButtonColor: '#1a2852'
        });
      }
    } catch (err) {
      logger.error("Erro ao enviar solicitação de redefinição:", err);
      await Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'Erro inesperado no servidor. Tente novamente mais tarde.',
        confirmButtonColor: '#1a2852',
        width: '450px'
      });
      return;
    }
  };

  // Trata o envio do formulário de login: envia e-mail e senha para o backend, verifica a resposta e redireciona o usuário para a dashboard se o login for bem-sucedido, ou mostra uma mensagem de erro se falhar.
  const fetchResults = async (e: React.FormEvent) => {
    e.preventDefault(); // Previne o comportamento padrão do formulário (recarregar a página)
    try {
      const response = await api.post("/login", { email, password }, { headers: { "Content-Type": "application/json" } });
      
      if (response.status === 200) {
        const data = response.data;

        logger.log("Login bem-sucedido:");
  
        if (!data.token) {
          throw new Error("Erro ao pegar o token de acesso do backend");
        }

        // Pop-up de sucesso
        await Swal.fire({
          icon: 'success',
          iconColor: 'rgb(16, 37, 83)',
          title: 'Login realizado com sucesso!',
          text: 'Redirecionando...',
          showConfirmButton: false,
          timer: 1500,
          timerProgressBar: true,
          width: '450px'
        });
  
        // Armazena o token e a role no localStorage para manter o usuário logado
        const authData = {
          token: data.token,
          role: data.role,
          name: data.name,
          id: data.id
        };
        
        localStorage.setItem("user", JSON.stringify(authData));
        setAuth(authData); // Atualiza o estado de autenticação global com os dados do usuário logado
        
        const userRole = data.role;

        // Redirecionamento baseado na role
        if (userRole === "ADMIN") {
          navigate("/register");
        } else {
          navigate("/dashboard");
        }
      }

    } catch (err) {
      // Pop-up de erro
      await Swal.fire({
        icon: 'error',
        title: 'Erro no login',
        text: 'Verifique suas credenciais e tente novamente.',
        confirmButtonColor: '#1a2852',
        width: '450px'
      });

      // Alerta no console para depuração
      logger.error("Erro no login:", err);
      return;
    }
  };

  // Estrutura visual da página de login: define containers, cores de fundo, centralização e painel principal onde todos os elementos do formulário serão exibidos.
  return (
    <Box 
      sx={{ 
        width: '100vw', 
        height: '100vh', 
        bgcolor: '#1a2852', 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
      }}
    >
      <Container maxWidth="xs">
        <Paper 
          elevation={3} 
          sx={{ 
            padding: 4, 
            borderRadius: 2,
            bgcolor: 'white',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Box sx={{ margin: '5px 0', textAlign: 'center' }}>
          </Box>

          <Box 
            component="form" 
            sx={{ 
              width: '100%',
              display: 'flex', 
              flexDirection: 'column', 
              gap: 2
            }}
            onSubmit={fetchResults} 
          >
            <Box>
              <img src={Logo} alt="Logo da Uni" style={{ display: 'flex', margin: '0 auto' }}/>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Identificação do docente *
              </Typography>
              
              <TextField // Inputs para e-mail e senha conectados aos estados, permitindo que o usuário digite as informações do login.
                required
                fullWidth
                id="email"
                variant="outlined"
                size="small"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-mail institucional"
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1,
                  }
                }}
              />
            </Box>
            
            <Box>
              <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
                Senha *
              </Typography>
              <TextField
                required
                fullWidth
                id="password"
                type="password"
                variant="outlined"
                size="small"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ 
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1,
                  }
                }}
              />
            </Box>

            <Link // Link “Esqueceu a senha?” que aciona a função de tratamento de esquecimento de senha ao ser clicado.
              component="span"
              onClick={handleForgotPassword}
              underline="hover"
              sx={{ 
                color: '#1976d2', 
                alignSelf: 'flex-start',
                fontSize: '0.875rem',
                mt: 1,
                cursor: 'pointer'
              }}
            >
              Esqueceu a senha?
            </Link>

            <Button  // Botão “ACESSAR” que envia o formulário estilizado e com comportamento de hover, responsável por acionar a função de login.
              variant="contained" 
              size="medium"
              type="submit"
              disabled = {!email || !password} // Desabilita o botão se e-mail ou senha estiverem vazios
              sx={{ 
                mt: 1,
                bgcolor: '#1a2852',
                '&:hover': {
                  bgcolor: '#141e3d',
                },
                width: '100%',
                borderRadius: 1,
                py: 1,
                textTransform: 'uppercase',
                opacity: (!email || !password) ? 0.5 : 1, // Deixa o botão semi-transparente se desabilitado
                cursor: (!email || !password) ? 'not-allowed' : 'pointer', // Muda o cursor se desabilitado
              }}
            >
              ACESSAR
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}

export default LoginPage;