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
import React, { useState } from 'react';
import { AppBar, Toolbar, IconButton, Stack, Button, Tooltip, Avatar, Box, Menu, MenuItem } from '@mui/material';

// >> IMPORTAÇÃO DE COMPONENTES <<
import Logo from '../../assets/Logo/logoUni.svg';
import { useNavigate } from "react-router-dom";

/*
|                       =========================================================
|                       ||           DECLARAÇÃO DE FUNÇÕES E VARIÁVEIS         ||
|                       =========================================================
*/

// Exporta o componente NavBar para ser usado em page.tsx/Dashboard
export default function NavBar() {
  const navigate = useNavigate();

  // Declaração de estado para o menu do usuário, permitindo que o usuário abra e feche o menu de preferências.
  // O tipo HTMLElement | null é usado para garantir que o estado possa ser um elemento HTML ou null.
  const [avatarMenuAnchorEl, setAvatarMenuAnchorEl] = useState<HTMLElement | null>(null);

  // Abre o menu do usuário.
  // O evento.currentTarget é usado para definir o elemento que será o âncora do menu.
  const openAvatarMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAvatarMenuAnchorEl(event.currentTarget);
  };

  // Fecha o menu do usuário.
  const closeAvatarMenu = () => {
    setAvatarMenuAnchorEl(null);
  };

  return (
    
    // Renderiza a barra de navegação com o logo, botões de navegação e menu do usuário
    <AppBar position="fixed" className="w-full" sx={{ height: '59px' }}>
      <Toolbar className="bg-primary flex-row justify-between" sx={{ minHeight: '59px !important' }}>
      <Box display="flex" alignItems="center">
        <IconButton size="large" edge="start" color="inherit" aria-label="logo">
        <img alt="Logo uni" src={Logo} width={200} />
        </IconButton>
      </Box>
      <Stack direction="row" spacing={0} className="absolute left-1/2 -translate-x-1/2 flex items-center h-full">
      <Button color="inherit" sx={{ minWidth: '151px', height: '59px' }} onClick={() => navigate("/dashboard")}>Home</Button>
        <Button color="inherit" sx={{ minWidth: '151px', height: '59px' }} onClick={() => navigate("/historico")}> Perguntas</Button>
        <Button color="inherit" sx={{ minWidth: '151px', height: '59px' }}>Reuniões</Button>
      </Stack>

      { /* Renderiza o menu do usuário com um avatar e opções de perfil, configurações e sair */ }
      <Box>
        <Tooltip title="Abrir Preferências">
        <IconButton onClick={openAvatarMenu}>
          <Avatar alt="Remy Sharp"  src="/static/images/avatar/2.jpg"   sx={{ width: 36, height: 36 }} />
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
        <MenuItem onClick={closeAvatarMenu}>Perfil</MenuItem>
        <MenuItem onClick={closeAvatarMenu}>Configurações</MenuItem>
        <MenuItem onClick={closeAvatarMenu}>Sair</MenuItem>
        </Menu>
      </Box>
      </Toolbar>
    </AppBar>
  );
}