'use client';

import React, { useState } from 'react';
import {
  IconButton, Button, Box, Menu, MenuItem,
  Card, Toolbar, Tooltip, Avatar, AppBar,
  ListItemIcon, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
  ToggleButton,
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';

import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';
import { useEffect } from 'react';

import style from './cadastro.module.css';
import ModalCadastrarUsuario from 'components/modals/modalCadastrarUsuario';
import type { FormDataType } from 'components/modals/modalCadastrarUsuario';
import ModalEditarUsuario from 'components/modals/modalEditarUsuario';

export default function Cadastro() {
  // Estados de controle
  const [openCadastrar, setOpenCadastrar] = useState(false);
  const [openEditar, setOpenEditar] = useState(false);
  const [selected, setSelected] = useState(false);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [avatarMenuAnchorEl, setAvatarMenuAnchorEl] = useState<null | HTMLElement>(null);
  const openUser = Boolean(anchorEl);

  // Estado do formulário
  const [formData, setFormData] = useState<FormDataType>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    cpf: '',
    role: '',
    course: '',
    phone: '',
    ra: '',
  });

  const [users, setUsers] = useState<FormDataType[]>([]); // Estado para armazenar os usuários cadastrados

  // Funções de manipulação
  const handleClick = (event: React.MouseEvent<HTMLElement>) => setAnchorEl(event.currentTarget);
  const handleCloseUser = () => setAnchorEl(null);

  const openAvatarMenu = (e: React.MouseEvent<HTMLButtonElement>) =>
    setAvatarMenuAnchorEl(e.currentTarget);
  const closeAvatarMenu = () => setAvatarMenuAnchorEl(null);

  const handleChangeValue = (e: React.ChangeEvent<HTMLInputElement>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSelect = (e: SelectChangeEvent<string>) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEditarUsuario = (usuario: FormDataType) => {
    setFormData(usuario); // Preenche os campos com os dados do usuário selecionado
    setOpenEditar(true);
  };

  const handleSubmitCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (formData.role !== 'STUDENT' && formData.password !== formData.confirmPassword) {
      alert('As senhas não coincidem!');
      return;
    }
  
    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
  
      if (!token) {
        console.warn('⚠️ Nenhum token encontrado! Você está autenticado?');
      }

      // Prepara o payload removendo campos desnecessários para STUDENT
      const payload = {
        name: formData.name,
        email: formData.email,
        cpf: formData.cpf,
        role: formData.role,
        phone: formData.phone,
        ra: formData.ra,
        course: formData.course,
        ...(formData.role !== 'STUDENT' && { password: formData.password }) // Só inclui a senha se não for aluno
      };
      
  
      const response = await axios.post(
        'http://localhost:3001/register',
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );
  
      console.log('Usuário cadastrado:', response.data);
  
      // Adiciona na tabela
      setUsers(prevUsers => [...prevUsers, formData]);
  
      // Fecha o modal
      setOpenCadastrar(false);
  
      // Reset do formulário
      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        cpf: '',
        role: '',
        course: '',
        phone: '',
        ra: '',
      });
    } catch (err) {
      console.error('Erro no cadastro:', err);
      alert('Erro ao cadastrar usuário. Verifique o console.');
    }
  };
  

  const handleSubmitEditar = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Usuário atualizado:', formData);
    setOpenEditar(false);
  };

  useEffect(() => {
    const fetchUsers = async () => {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
  
      try {
        const response = await axios.get('http://localhost:3001/users', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUsers(response.data);
      } catch (err) {
        console.error('Erro ao buscar usuários:', err);
      }
    };
  
    fetchUsers();
  }, []);

  return (
    <Box>
      {/* Navbar */}
      <AppBar position="static" className="w-full">
        <Toolbar className="bg-primary flex-row justify-between">
          <Tooltip title="Abrir Preferências">
            <IconButton onClick={openAvatarMenu}>
              <Avatar alt="Remy Sharp" src="/static/images/avatar/2.jpg" sx={{ width: 36, height: 36 }} />
            </IconButton>
          </Tooltip>
          <Menu
            id="avatar-menu"
            anchorEl={avatarMenuAnchorEl}
            open={Boolean(avatarMenuAnchorEl)}
            onClose={closeAvatarMenu}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          >
            <MenuItem onClick={closeAvatarMenu}>Perfil</MenuItem>
            <MenuItem onClick={closeAvatarMenu}>Configurações</MenuItem>
            <MenuItem onClick={closeAvatarMenu}>Sair</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      {/* Card de boas-vindas */}
      <Card className={style.cardBemVindo}>
        <Box>
          <h1 className="text-lg font-extrabold mb-[1%]">Bem-vindo(a) à Central de Cadastro!</h1>
          <p className="text-sm font-normal text-[#4B5563]">
            Aqui, você pode gerenciar todos os usuários do sistema, adicionando, removendo ou alterando seus níveis de acesso de forma rápida e segura.
          </p>
        </Box>
        <Button
          onClick={() => setOpenCadastrar(true)}
          sx={{ backgroundColor: 'rgb(16, 37, 83)', borderRadius: '8px', color: 'white' }}
        >
          <AddIcon />
        </Button>
      </Card>

      {/* Card de usuários cadastrados */}
      <Card className={style.cardUsuariosCadastrados}>
        <div className="flex items-center">
          <h1 className="text-lg font-extrabold w-[40%] mr-5 whitespace-nowrap flex-1">Usuários cadastrados</h1>
          <div className="flex items-center justify-center bg-primary text-white h-7 w-7 ml-[2%] mb-1 mt-1 rounded-md">{users.length}</div>
        </div>
        <input
          type="search"
          placeholder="Buscar"
          className="w-[40%] ml-[25%] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
        />
      </Card>

      {/* Tabela */}
      <div className="m-[2%]">
        <TableContainer component={Paper}>
          <Table aria-label="tabela de usuários">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell align="center">Cargo Universitário</TableCell>
                <TableCell align="center">E-mail</TableCell>
                <TableCell align="center">Curso</TableCell>
                <TableCell align="center">Telefone</TableCell>
                <TableCell align="center">Matrícula</TableCell>
                <TableCell align="center">Situação</TableCell>
                <TableCell align="center">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.email}>
                  <TableCell>{user.name}</TableCell>
                  <TableCell align="center">{user.role}</TableCell>
                  <TableCell align="center">{user.email}</TableCell>
                  <TableCell align="center">{user.course}</TableCell>
                  <TableCell align="center">{user.phone}</TableCell>
                  <TableCell align="center">{user.ra}</TableCell>
                  <TableCell align="center">
                    <ToggleButton
                      value="check"
                      selected={selected}
                      onChange={() => setSelected(prev => !prev)}
                    >
                      <CheckIcon />
                    </ToggleButton>
                  </TableCell>
                  <TableCell align="center">
                    <IconButton onClick={handleClick}>
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      anchorEl={anchorEl}
                      open={openUser}
                      onClose={handleCloseUser}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                      <MenuItem onClick={() => {
                        handleCloseUser();
                        handleEditarUsuario({
                          name: user.name,
                          email: user.email,
                          password: '',
                          confirmPassword: '',
                          cpf: user.cpf || '',
                          role: user.role,
                          course: user.course,
                          phone: user.phone,
                          ra: user.ra,
                        });
                      }}>
                        <ListItemIcon>
                          <EditIcon />
                        </ListItemIcon>
                        Editar
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </div>

      {/* Modais */}
      <ModalCadastrarUsuario
        open={openCadastrar}
        onClose={() => setOpenCadastrar(false)}
        formData={formData}
        onChange={handleChangeValue}
        onSelect={handleSelect}
        onSubmit={handleSubmitCadastrar}
      />
      <ModalEditarUsuario
        open={openEditar}
        onClose={() => setOpenEditar(false)}
        formData={formData}
        onChange={handleChangeValue}
        onSelect={handleSelect}
        onSubmit={handleSubmitEditar}
      />
    </Box>
  );
}
