/*
| > Autor dos Comentários: Arthur Gabriel Peruchi Trindade - FTT
| > Data dos Comentários: 21/08/2025
|
|                       =========================================================
|                       ||                         NAVBAR                      ||
|                       =========================================================

1. O QUE É ESSE ARQUIVO?
> R.: Esse arquivo é um componente React que exibe a barra de navegação do Dashboard.


2. PARA QUE SERVE ESSE ARQUIVO?
> R.: Ele serve para permitir que o usuário navegue entre as diferentes seções do Dashboard, como Home, Perguntas e Reuniões, e também para acessar o menu de preferências do usuário.

|                       =========================================================
|                       ||      IMPORTAÇÕES DE BIBLIOTECAS E COMPONENTES       ||
|                       =========================================================
*/

// >> INSTRUÇÃO DA DIRETIVA ESPECIAL "use client" <<
"use client";

// 1. PARA QUE SERVE ESSE COMANDO?
// R.:
// | O Next.js 13+ usa por padrão "Server Components", ou seja, componentes que são renderizados no servidor (backend). 
// | Para que o componente funcione no navegador do usuário, é necessário o uso do comando "use client", o qual transforma o arquivo em um Client Component.
// | Isso permite o uso de hooks de estado/efeito, de APIs e a manipulação de estados e eventos do usuário.

// >> IMPORTAÇÃO DE BIBLIOTECAS <<
import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, IconButton, Stack, Button, Tooltip, Avatar, Box, Menu, MenuItem, Typography } from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import axios from 'axios';
import { useNavigate } from "react-router-dom";

// >> IMPORTAÇÃO DE COMPONENTES <<
import Logo from '../../assets/Logo/logoUni.svg';
import Swal from 'sweetalert2';

/*
|                       =========================================================
|                       ||           DECLARAÇÃO DE FUNÇÕES E VARIÁVEIS         ||
|                       =========================================================
*/

// Define os tipos possíveis de navbar
type NavBarType = 'admin' | 'dashboard';

interface NavBarProps {
  type?: NavBarType;
}
// Exporta o componente NavBar para ser usado em page.tsx/Dashboard
export default function NavBar({ type }: NavBarProps) {

  // Declaração de estado para o menu do usuário, permitindo que o usuário abra e feche o menu de preferências.
  // O tipo HTMLElement | null é usado para garantir que o estado possa ser um elemento HTML ou null.
  const [avatarMenuAnchorEl, setAvatarMenuAnchorEl] = useState<HTMLElement | null>(null);
  const [userInfo, setUserInfo] = useState<{ name: string; email: string } | null>(null);

  // Abre o menu do usuário.
  // O evento.currentTarget é usado para definir o elemento que será o âncora do menu.
  const openAvatarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAvatarMenuAnchorEl(event.currentTarget);
  };

  // Fecha o menu do usuário.
  const closeAvatarMenu = () => {
    setAvatarMenuAnchorEl(null);
  };

  const navigate = useNavigate();
  
  // Define os botões de navegação com base no tipo de navbar
  const navButtons = type === 'admin'
    ? [{ label: 'Central de Cadastro', onClick: () => console.log('Central de Cadastro') }]
    : [
        { label: 'Home', onClick: () => navigate("/dashboard") },
        { label: 'Histórico', onClick: () => navigate("/historico") },
      ];

   // Busca os dados do usuário logado
   useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const userString = localStorage.getItem("user");
        const user = userString ? JSON.parse(userString) : null;
        const token = user?.token || "";
        if (!token) return;
  
        const response = await axios.get("http://localhost:3001/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
  
  
        if (response.data.success && response.data.data?.userInfo) {
          setUserInfo(response.data.data.userInfo);
        }
      } catch (err) {
        console.error("Erro ao buscar info do usuário:", err);
      }
    };
  
    fetchUserInfo();
  }, []);
  
  // -- Função de logout --
  const handleLogout = async () => {
    // 1. Pop-up de confirmação de logout
    const result = await Swal.fire({
      title: "Deseja realmente sair?",
      text: "Você será desconectado do sistema.",
      confirmButtonText: "Sair",
      confirmButtonColor: "#102553",
      icon: "warning",
      iconColor: "#102553",
      showCancelButton: true,
      cancelButtonText: "Cancelar",
      width: 450,

      didOpen: () => {
        const confirmBtn = Swal.getConfirmButton();
        if (confirmBtn) confirmBtn.style.width = "140px";

        const cancelBtn = Swal.getCancelButton();
        if (cancelBtn) cancelBtn.style.width = "140px";
      },
    });

    if (!result.isConfirmed) return;

    // 2. Limpa o usuário do localStorage
    localStorage.removeItem("user");

    // 3. Redireciona para login
    navigate("/login");
  };

  return (
    
    // Renderiza a barra de navegação com o logo, botões de navegação e menu do usuário
    <AppBar position="fixed" className="w-screen" sx={{ height: '59px', backgroundColor: "var(--navbar-bg) !important" }}>
      <Toolbar className="bg-primary flex-row justify-between" sx={{ minHeight: '59px !important' }}>
      <Box display="flex" alignItems="center">
        <img alt="Logo uni" src={Logo} width={200} />
      </Box>
      <Stack direction="row" spacing={0} className="absolute left-1/2 -translate-x-1/2 flex items-center h-full">
        {navButtons.map((btn) => (
          <Button
            key={btn.label}
            color="inherit"
            sx={{ minWidth: '151px', height: '59px' }}
            onClick={btn.onClick}
          >
            {btn.label}
          </Button>
        ))}
      </Stack>

      { /* Renderiza o menu do usuário com um avatar e opções de perfil e sair */ }
      <Box>
        <Tooltip title="Abrir Preferências">
        <IconButton onClick={openAvatarMenu}>
          <Avatar alt={userInfo?.name || "Usuário"}  src="/static/images/avatar/2.jpg"   sx={{ width: 36, height: 36 }} />
        </IconButton>
          </Tooltip>
            <Menu
              sx={{mt:'45px'}}
              id="avatar-menu"
              anchorEl={avatarMenuAnchorEl}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              open={Boolean(avatarMenuAnchorEl)}
              onClose={closeAvatarMenu}
        >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle1">{userInfo?.name}</Typography>
          <Typography variant="body2" color="text.secondary">{userInfo?.email}</Typography>
        </Box>
        <MenuItem onClick={handleLogout}>
          <LogoutIcon fontSize="small" sx={{ mr: 1 }} />Sair
        </MenuItem>
        </Menu>
      </Box>
      </Toolbar>
    </AppBar>
  );
}