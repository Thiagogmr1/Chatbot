'use client';

import React, { useState } from 'react';
import {
  IconButton, Button, Box, Menu, MenuItem,
  Card, Toolbar, Tooltip, Avatar, AppBar,
  ListItemIcon, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
  Switch, FormControlLabel, Typography
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';
import { useEffect } from 'react';
import Swal from 'sweetalert2';

import style from './cadastro.module.css';
import ModalCadastrarUsuario from 'components/modals/modalCadastrarUsuario';
import type { FormDataType } from 'components/modals/modalCadastrarUsuario';
import ModalEditarUsuario from 'components/modals/modalEditarUsuario';

export default function Cadastro() {
  // Estados de controle
  const [openCadastrar, setOpenCadastrar] = useState(false);
  const [openEditar, setOpenEditar] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<{ [id: number]: boolean }>({});
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [menuUser, setMenuUser] = useState<FormDataType | null>(null);
  const [avatarMenuAnchorEl, setAvatarMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(6);

  // Estado do formulário
  const [formDataCadastrar, setFormDataCadastrar] = useState<FormDataType>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    phone: [{ value: '' }],
    ra: [{ value: '', course: '' }],
  });

  const [formDataEditar, setFormDataEditar] = useState<FormDataType>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    phone: [{ value: '' }],
    ra: [{ value: '', course: '' }]
  });

  const [editPassword, setEditPassword] = useState(false);

  const onChangeCadastrar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormDataCadastrar((prev) => {
      const newData = { ...prev };
      const path = name
        .replace(/\[(\d+)\]/g, '.$1') // transforma ra[0].value → ra.0.value
        .split('.');

      let current: any = newData;
      for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];
        if (!(key in current))
          current[key] = isNaN(Number(path[i + 1])) ? {} : [];
        current = current[key];
      }

      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  const onChangeEditar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormDataEditar((prev) => {
      const newData = { ...prev };
      const path = name
        .replace(/\[(\d+)\]/g, '.$1') // transforma ra[0].value → ra.0.value
        .split('.');

      let current: any = newData;
      for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];
        if (!(key in current))
          current[key] = isNaN(Number(path[i + 1])) ? {} : [];
        current = current[key];
      }
      
      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  const [users, setUsers] = useState<FormDataType[]>([]); // Estado para armazenar os usuários cadastrados

  // Função para formatar Telefone (XX) XXXXX-XXXX
  const formatPhone = (phone: string) => {
    return phone.replace(/\D/g, '') // Remove tudo o que não é número
      .replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  };

  // Funções de manipulação
  const handleClick = (event: React.MouseEvent<HTMLElement>, user: FormDataType) => {
    setAnchorEl(event.currentTarget);
    setMenuUser(user); // ← salva o usuário do botão clicado
  };

  const openAvatarMenu = (e: React.MouseEvent<HTMLButtonElement>) =>
    setAvatarMenuAnchorEl(e.currentTarget);
  const closeAvatarMenu = () => setAvatarMenuAnchorEl(null);

  const handleSelectCadastrar = (e: SelectChangeEvent<string>) =>
    setFormDataCadastrar({ ...formDataCadastrar, [e.target.name]: e.target.value });

  const handleSelectEditar = (e: SelectChangeEvent<string>) =>
    setFormDataEditar({ ...formDataEditar, [e.target.name]: e.target.value });

  const [userToEdit, setUserToEdit] = useState<FormDataType | null>(null);

  const handleEditarUsuario = (usuario: FormDataType) => {
    // Faz um clone profundo pra quebrar a referência
    const clonedUser = JSON.parse(JSON.stringify(usuario));
  
    setUserToEdit(clonedUser);
    setFormDataEditar({
      id: clonedUser.id,
      name: clonedUser.name || '',
      email: clonedUser.email || '',
      password: '',
      confirmPassword: '',
      role: clonedUser.role || '',
      phone: clonedUser.phone?.length ? clonedUser.phone : [{ value: '' }],
      ra: clonedUser.ra?.length ? clonedUser.ra : [{ value: '', course: '' }],
    });

    console.log('Editando usuário:', clonedUser);
  
    setOpenEditar(true);
  };
  
  const handleSubmitCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (formDataCadastrar.role !== 'STUDENT' && formDataCadastrar.password !== formDataCadastrar.confirmPassword) {
      Swal.fire({
        icon: 'error',
        title: 'Erro!',
        text: 'As senhas não coincidem!',
        showConfirmButton: false,
        width: '450px',
      });
      return;
    }
  
    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
  
      if (!token) {
        console.warn('⚠️ Nenhum token encontrado! Você está autenticado?');
      }

      // Remove máscara do telefone antes de enviar:
      const cleanedPhone = formDataCadastrar.phone?.map(p => ({
        ...p,
        value: p.value.replace(/\D/g, ''),
      }));

      // Prepara o payload removendo campos desnecessários para STUDENT
      const payload: any = {
        name: formDataCadastrar.name,
        email: formDataCadastrar.email,
        role: formDataCadastrar.role,
        phone: cleanedPhone?.[0]?.value || '',
        ra: formDataCadastrar.ra?.[0]?.value || '',
        course: formDataCadastrar.ra?.[0]?.course || '',
      };
      
      // Para coordenador/supervisor, adiciona a senha
      if (formDataCadastrar.role !== 'STUDENT') {
        payload.password = formDataCadastrar.password;
      }
      
      console.log('Payload enviado:', payload);

      let endpoint = '';
      
      if (formDataCadastrar.role === 'STUDENT') {
        endpoint = 'http://localhost:3001/admin/register/student'; // Endpoint para estudantes
      } 
      else if (formDataCadastrar.role === 'SUPERVISOR' || formDataCadastrar.role === 'COORDINATOR') {
        endpoint = 'http://localhost:3001/admin/register/academic'; // Endpoint para acadêmicos
      }
      else {
        alert('Cargo inválido!');
        return;
      }

      const response = await axios.post(
        endpoint,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        }
      );

      // Pop-up de sucesso
      Swal.fire({
        icon: 'success',
        iconColor: '#102753',
        title: 'Sucesso!',
        text: 'Usuário cadastrado com sucesso.',
        confirmButtonText: 'OK',
        confirmButtonColor: '#102753',
        width: '450px',
      });

      // Aviso no console
      console.log('Usuário cadastrado:', response.data);
  
      // Adiciona na tabela
      setUsers(prevUsers => [...prevUsers, formDataCadastrar]);
  
      // Fecha o modal
      setOpenCadastrar(false);
  
      // Reset do formulário
      setFormDataCadastrar({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: '',
        phone: [{ value: '' }],
        ra: [{ value: '', course: '' }],
      });
    } catch (err) {
      if (axios.isAxiosError(err) && err.response) {
        console.error('Erro no cadastro:', err.response.data); 
        Swal.fire({
          icon: 'error',
          title: 'Erro!',
          text: `Não foi possível cadastrar o usuário. Detalhes: ${err.response.data.message || 'Tente novamente.'}`,
          confirmButtonColor: '#102753',
          width: '450px',
        });
      } else {
        console.error('Erro desconhecido no cadastro:', err);
        Swal.fire({
          icon: 'error',
          title: 'Erro!',
          text: 'Não foi possível cadastrar o usuário. Tente novamente.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
      }
    }
  };

  const handleSubmitEditar = async (e: React.FormEvent) => {
    e.preventDefault();

    // Monta o objeto no formato que o backend espera
    const dadosAtualizados: any = {
      user: {
        name: formDataEditar.name,
        email: formDataEditar.email,
      },
      phone: {
        id: formDataEditar.phone?.[0]?.id,
        value: formDataEditar.phone?.[0]?.value || '',
      },
    };

    // Se o admin estiver editando a senha
    if (editPassword && formDataEditar.password) {
      dadosAtualizados.user.password = formDataEditar.password;
    }

    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';

      if (!token) {
        console.error('Token não encontrado');
        return;
      }

      const response = await fetch(`http://localhost:3001/update/${formDataEditar.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(dadosAtualizados),
      });

      console.log('Requisição PUT:', dadosAtualizados);
  
      if (!response.ok) {
        const errorData = await response.json();
        console.error('Erro ao atualizar usuário:', errorData);
        return;
      }
  
      // Sucesso: fecha modal e reseta estado de senha
      setOpenEditar(false);
      setEditPassword(false);

      // Pop-up de sucesso
      Swal.fire({
        icon: 'success',
        iconColor: '#102753',
        title: 'Sucesso!',
        text: 'Usuário atualizado com sucesso.',
        confirmButtonText: 'OK',
        confirmButtonColor: '#102753',
        width: '450px',
      });
  
      console.log('Usuário atualizado com sucesso!');
  
      // Atualiza o estado local dos usuários
      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u.id === formDataEditar.id
            ? {
                ...u,
                name: formDataEditar.name,
                email: formDataEditar.email,
                phone: formDataEditar.phone,
                ra: formDataEditar.ra,
                role: formDataEditar.role,
              }
            : u
        )
      );

    } catch (error) {
      console.error('Erro na requisição:', error);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
  
      try {
        let allUsers: any[] = [];
        let page = 1;
        let hasMore = true;
  
        while (hasMore) {
          const response = await axios.get(`http://localhost:3001/admin/users?page=${page}&limit=10`, {
            headers: { Authorization: `Bearer ${token}` },
          });
  
          const data = response.data.data;
          if (data.length === 0) {
            hasMore = false;
          } else {
            allUsers = [...allUsers, ...data];
            page++;
          }
        }
  
        // Filtro para remover usuários com situação 'DELETED'
        const filtered = allUsers.filter((u: any) => u.situation !== 'DELETED');
        setUsers(filtered);
  
        // Mapeia os status atuais no estado selectedUsers
        const statusMap = filtered.reduce((acc: any, u: any) => {
          acc[u.id] = u.situation === 'ACTIVE';
          return acc;
        }, {});
        setSelectedUsers(statusMap);
  
      } catch (err) {
        console.error('Erro ao buscar usuários:', err);
      }
    };
  
    fetchUsers();
  }, []);
  
  const handleToggleSituacao = async (userId: number, currentValue: boolean) => {
    const newStatus = !currentValue;
    setSelectedUsers((prev) => ({ ...prev, [userId]: newStatus }));
  
    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
  
      await axios.put(
        `http://localhost:3001/update/${userId}`,
        { situation: newStatus ? 'ACTIVE' : 'INACTIVE' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      console.log(`Usuário ${userId} agora está ${newStatus ? 'ATIVO' : 'INATIVO'}`);
    } catch (err) {
      console.error('Erro ao atualizar situação do usuário:', err);
    }
  };

  // Mapeamento de roles para labels amigáveis
  const roleLabels: Record<string, string> = {
    STUDENT: 'Aluno',
    COORDINATOR: 'Coordenador(a) Geral',
    SUPERVISOR: 'Coordenador(a) Pedagógico',
    ADMIN: 'Administrador',
  };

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
          <div className="flex items-center justify-center bg-primary text-white h-7 ml-[2%] mb-1 mt-1 rounded-md px-2 min-w-[28px]">{users.length}</div>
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
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Nome</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Cargo Universitário</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>E-mail</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Curso</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Telefone</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Matrícula</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Situação</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold' }}>Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rowsPerPage === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Nenhum usuário exibido (defina "Usuários por página" maior que 0)
                </TableCell>
              </TableRow>
            ) : (
              users
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user) => (
                <TableRow key={user.email}>
                  <TableCell align="center" 
                    sx={{
                      maxWidth: 150,            // largura máxima da célula
                      whiteSpace: 'nowrap',     // não quebrar linha
                      overflow: 'hidden',       // esconder o texto que passar do limite
                      textOverflow: 'ellipsis', // mostrar reticências
                    }}>{user.name}</TableCell>
                  <TableCell align="center"
                    sx={{
                      maxWidth: 150,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >{roleLabels[user.role] || user.role}</TableCell>
                  <TableCell align="center"
                    sx={{
                      maxWidth: 150,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >{user.email}</TableCell>
                  <TableCell align="center"
                    sx={{
                      maxWidth: 150,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >{user.ra?.[0]?.course || '-'}</TableCell>
                  <TableCell align="center"
                    sx={{
                      maxWidth: 150,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >{formatPhone(user.phone?.[0]?.value || '-')}</TableCell>
                  <TableCell align="center"
                    sx={{
                      maxWidth: 150,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >{user.ra?.[0]?.value || '-'}</TableCell>
                  <TableCell align="center"
                    sx={{
                      maxWidth: 10,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'clip',
                    }}
                  >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!selectedUsers[user.id!]}
                        onChange={() =>
                          handleToggleSituacao(user.id!, !!selectedUsers[user.id!])
                        }
                        disabled={user.situation === 'DELETED'} // desativa o switch se o usuário estiver deletado
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#102753',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#102753',
                          },
                        }}
                      />
                    }
                    label={
                      user.situation === 'DELETED'
                        ? 'Deletado'
                        : selectedUsers[user.id!]
                        ? 'Ativo'
                        : 'Inativo'
                    }
                    labelPlacement="end"
                    sx={{
                      '& .MuiFormControlLabel-label': {
                        fontWeight: 'bold',
                        fontSize: '0.875rem',
                        color:
                          user.situation === 'DELETED'
                            ? '#9CA3AF'
                            : selectedUsers[user.id!]
                            ? '#102753'
                            : '#9CA3AF',
                      },
                    }}
                  />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton onClick={(e) => handleClick(e, user)}>
                      <MoreVertIcon />
                    </IconButton>
                    <Menu
                      anchorEl={anchorEl}
                      open={Boolean(anchorEl)}
                      onClose={() => {
                        setAnchorEl(null);
                        setMenuUser(null);
                      }}
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    >
                      <MenuItem
                        onClick={() => {
                          if (menuUser) {
                            handleEditarUsuario(menuUser);
                          }
                          setAnchorEl(null);
                          setMenuUser(null);
                        }}
                      >
                        <ListItemIcon>
                          <EditIcon />
                        </ListItemIcon>
                        Editar
                      </MenuItem>
                    </Menu>
                  </TableCell>
                </TableRow>
              ))
            )}
            </TableBody>
          </Table>
          <Box
            display="flex"
            justifyContent="center"
            alignItems="center"
            sx={{
              mt: 1.5,
              p: 1,
              mb: 1.5
            }}
          >
            {/* Barra de paginação compacta */}
            <Box display="flex" alignItems="center" gap={2}>
              <Typography variant="body2">
                {`${page * rowsPerPage + 1}-${Math.min(
                  (page + 1) * rowsPerPage,
                  users.length
                )} de ${users.length}`}
              </Typography>

              {/* Controles de navegação */}
              <Box display="flex" gap={1} alignItems="center">
                {/* Ir para o início */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setPage(0)}
                  disabled={page === 0}
                  sx={{ minWidth: 32, borderColor: '#102753', color: '#102753' }}
                >
                  «
                </Button>

                {/* Voltar uma */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
                  disabled={page === 0}
                  sx={{ minWidth: 32, borderColor: '#102753', color: '#102753' }}
                >
                  ‹
                </Button>

                {/* Botões de páginas visíveis */}
                {(() => {
                  const totalPages = Math.ceil(users.length / rowsPerPage);
                  const maxVisible = 3;

                  // Define o primeiro e último botão visível
                  let start = Math.max(0, page - 1);
                  let end = Math.min(totalPages, start + maxVisible);

                  // Ajusta se estiver perto do final
                  if (end - start < maxVisible) {
                    start = Math.max(0, end - maxVisible);
                  }

                  const pages = [];
                  for (let i = start; i < end; i++) {
                    pages.push(
                      <Button
                        key={i}
                        variant={i === page ? 'contained' : 'outlined'}
                        size="small"
                        onClick={() => setPage(i)}
                        sx={{
                          minWidth: 32,
                          padding: '4px 8px',
                          backgroundColor: i === page ? '#102753' : 'transparent',
                          color: i === page ? 'white' : '#102753',
                          borderColor: '#102753',
                          '&:hover': {
                            backgroundColor: i === page ? '#102753' : '#e5e7eb',
                          },
                        }}
                      >
                        {i + 1}
                      </Button>
                    );
                  }

                  return pages;
                })()}

                {/* Avançar uma */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    setPage((prev) =>
                      Math.min(prev + 1, Math.ceil(users.length / rowsPerPage) - 1)
                    )
                  }
                  disabled={page >= Math.ceil(users.length / rowsPerPage) - 1}
                  sx={{ minWidth: 32, borderColor: '#102753', color: '#102753' }}
                >
                  ›
                </Button>

                {/* Ir para o fim */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    setPage(Math.ceil(users.length / rowsPerPage) - 1)
                  }
                  disabled={page >= Math.ceil(users.length / rowsPerPage) - 1}
                  sx={{ minWidth: 32, borderColor: '#102753', color: '#102753' }}
                >
                  »
                </Button>
              </Box>
            </Box>
          </Box>
        </TableContainer>
      </div>

      {/* Modais */}
      <ModalCadastrarUsuario
        open={openCadastrar}
        onClose={() => setOpenCadastrar(false)}
        formData={formDataCadastrar}
        onChange={onChangeCadastrar}
        onSelect={handleSelectCadastrar}
        onSubmit={handleSubmitCadastrar}
      />
      <ModalEditarUsuario
        open={openEditar}
        onClose={() => setOpenEditar(false)}
        formData={formDataEditar}
        onChange={onChangeEditar}
        onSelect={handleSelectEditar}
        onSubmit={handleSubmitEditar}
        editPassword={editPassword}
        setEditPassword={setEditPassword}
      />
    </Box>
  );
}