'use client'

import React, { useState } from 'react';
import { IconButton, Button, Box, Menu, MenuItem,
Card, Modal, Typography, TextField, FormControl, InputLabel, ToggleButton, ListItemIcon, Select, AppBar, Toolbar, Tooltip, Avatar } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';

import style from './cadastro.module.css';
   
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';

function createData(
  name: string,
  role: string,
  email: string,  
  course: string,
  phone: string,
  ra: number,
  situation: React.ReactNode,
) {
  return { name, role, email, course, phone, ra, situation };
}

export default function Register() {

  // Estados para modais
  const [open, setOpen] = React.useState(false);
  const [openEdit, setOpenEdit] = React.useState(false);
  
  // Funções para modal de cadastro
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  
  // Funções para modal de edição
  const handleOpenEdit = () => setOpenEdit(true);
  const handleCloseEdit = () => setOpenEdit(false);

  // Estado para seleção de perfil
  const [age, setAge] = React.useState('');
  const handleChange = (event: SelectChangeEvent) => {
    setAge(event.target.value as string);
  };

  // Estado para seleção de usuário
  const [selected, setSelected] = React.useState(false);

  // Dados da tabela
  const rows = [
    createData(
      'Natasha Sophie Pereira', 
      'Coordenador(a) Geral', 
      'natashasophie@unievangelica.edu.br', 
      'Eng. de Software e ADS', 
      '(61) 99957-2186', 
      1234567, 
      <ToggleButton
        value="check"
        selected={selected}
        onChange={() => setSelected((prevSelected) => !prevSelected)}
      >
        <CheckIcon />
      </ToggleButton>
    ),
  ];

  // Estados para menus
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const openUser = Boolean(anchorEl);

  // Funções para menu de usuário
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseUser = () => {
    setAnchorEl(null);
  };


// Estado fora das funções para ser acessível globalmente
const [formData, setFormData] = useState({
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: '', 
  course: '',
  phone: '',
  ra: '', 
});

// função para cadastro de usuário (mantida por compatibilidade)

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (formData.password !== formData.confirmPassword) {
    alert("As senhas não coincidem!");
    return;
  }

  try {
    // Remove confirmPassword (não deve ser enviado ao backend)
    const { ...dataToSend } = formData;

    const response = await axios.post('http://localhost:5002/register', 
      dataToSend, // Envia os dados diretamente
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Usuário cadastrado:", response.data);
    handleClose(); // Fecha o modal após sucesso
  } catch (err) {
    console.error('Erro no cadastro:', err);
    alert("Erro ao cadastrar usuário. Verifique o console.");
  }
};




const handleChangeValue = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name,  value } = e.target;
  setFormData(prevState => ({
    ...prevState,
    [name]: value, 
  }));
};


const handleSelect= (e: SelectChangeEvent<string>) => {
  const { name,  value } = e.target;
  setFormData(prevState => ({
    ...prevState,
    [name]: value, 
  }));
};


  const [avatarMenuAnchorEl, setAvatarMenuAnchorEl] = React.useState<null | HTMLElement>(null);

  function openAvatarMenu(event: React.MouseEvent<HTMLButtonElement>): void {
    setAvatarMenuAnchorEl(event.currentTarget);
  }

  function closeAvatarMenu(): void {
    setAvatarMenuAnchorEl(null);
  }

  return (
    <Box>
    {/* Navbar */}
    <AppBar position="static" className="w-full">
      <Toolbar className="bg-primary flex-row justify-between">
        <Box>
          <Tooltip title="Abrir Preferências">
            <IconButton onClick={openAvatarMenu}>
              <Avatar alt="Remy Sharp" src="/static/images/avatar/2.jpg" sx={{ width: 36, height: 36 }} />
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
      
      {/* Card de bem-vindo */}
      <Card className={style.cardBemVindo}>
        <Box>
          <h1 className="text-lg font-extrabold mb-[1%]">Bem-vindo(a) à Central de Cadastro!</h1>
          <p className="text-sm font-normal text-[#4B5563]">Aqui, você pode gerenciar todos os usuários do sistema, adicionando, removendo ou alterando seus níveis de acesso de forma rápida e segura.</p>
        </Box>
        <Button color="inherit" className='bg-primary text-white'>
          <Button onClick={handleOpen}><AddIcon className='text-white'/></Button>

          {/* Modal de Cadastro */}
          <Modal
            open={open}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box 
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                         w-[400px] bg-white border-2 border-black shadow-lg 
                         p-4 flex flex-col items-center justify-center space-y-4"
            >
              <Typography 
                id="modal-modal-title" 
                variant="h6" 
                component="h2" 
                className="w-full text-center mb-2"
              >
                Cadastrar novo usuário
              </Typography>
              <Typography 
                id="modal-modal-description" 
                className="w-full text-center mb-2"
              >
                Preencha todos os campos para concluir o cadastro do usuário.
              </Typography>
              
              <TextField
                required
                fullWidth
                id="Nome"
                type="text"
                variant="outlined"
                name='name'
                size="small"
                onChange={handleChangeValue}
                value={formData.name}
                placeholder='Nome*'
                className="w-full mb-2"
              />
              
              <FormControl fullWidth className="mb-2">
                <InputLabel id="perfil-select-label">Perfil</InputLabel>
                <Select
                  labelId="perfil-select-label"
                  id="perfil-select"
                  value={formData.role}
                  label="Perfil"
                  name='role'
                  onChange={handleSelect}
                  >
                  <MenuItem value={'Coordenador(a) Geral'}>Coordenador(a) Geral</MenuItem>
                  <MenuItem value={'Coordenador(a) Pedagógico'}>Coordenador(a) Pedagógico</MenuItem>
                  <MenuItem value={'Aluno'}>Aluno(a)</MenuItem>

                </Select>
              </FormControl>

              <TextField
                required
                fullWidth
                id="Matrícula"
                type="number"
                name='ra'
                variant="outlined"
                size="small"
                onChange={handleChangeValue}
                value={formData.ra}
                placeholder='Matrícula*'
                className="w-full mb-2"
              />

              <TextField
                required
                fullWidth
                id="E-mail"
                type="email"
                name='email'
                variant="outlined"
                size="small"
                onChange={handleChangeValue}
                value={formData.email}
                placeholder='E-mail*'
                className="w-full mb-2"
              />

              <TextField
                required
                fullWidth
                id="Telefone"
                type="number"
                name='phone'
                variant="outlined"
                size="small"
                onChange={handleChangeValue}
                value={formData.phone}
                placeholder='Telefone*'
                className="w-full mb-2"
              />

              <TextField
                required
                fullWidth
                id="Curso"
                type="text"
                name='course'
                variant="outlined"
                size="small"
                onChange={handleChangeValue}
                value={formData.course}
                placeholder='Curso*'
                className="w-full mb-2"
              />

              <TextField
                required
                fullWidth
                id="Senha"
                type="password"
                name='password'
                variant="outlined"
                size="small"
                onChange={handleChangeValue}
                value={formData.password}
                placeholder='Senha*'
                className="w-full mb-2"
              />

              <TextField
                required
                fullWidth
                id="Confirmação"
                type="password"
                name='confirmPassword'
                variant="outlined"
                size="small"
                onChange={handleChangeValue}
                value={formData.confirmPassword}
                placeholder='Confirmação de senha*'
                className="w-full mb-2"
              />
              
              <Button 
                className="bg-primary text-white mt-2 w-full" 
                onClick={handleSubmit} 
                type="submit"
              >
                Cadastrar
              </Button>
            </Box>
          </Modal>
        </Button>
      </Card>

      <Card className={style.cardUsuariosCadastrados}> 
        <div className='flex items-center'>
          <h1 className="text-lg font-extrabold w-[40%] mr-5 whitespace-nowrap flex-1">Usuários cadastrados</h1>
          <div className="flex items-center justify-center bg-primary text-white h-7 w-7 ml-[2%] mb-1 mt-1 rounded-md">1</div>
        </div>

        <input type="search" placeholder="Buscar" className="w-[40%] ml-[25%] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm" />
      </Card>

      <Box sx={{ width: '100%', overflowX: 'auto' }} className="mt-4">
        <TableContainer component={Paper}>
          <Table aria-label="simple table" className="w-full">
            <TableHead>
              <TableRow>
                <TableCell>Nome</TableCell>
                <TableCell align="center">Cargo Universitário</TableCell>
                <TableCell align="center">E-mail</TableCell>
                <TableCell align="center">Curso</TableCell>
                <TableCell align="center">Nº de telefone</TableCell>
                <TableCell align="center">Matrícula</TableCell>
                <TableCell align="center">Situação</TableCell>
                <TableCell align="center">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.name}>
                  <TableCell component="th" scope="row">{row.name}</TableCell>
                  <TableCell align="center">{row.role}</TableCell>
                  <TableCell
                    align="center"
                    sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {row.email}
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {row.course}
                  </TableCell>
                  <TableCell align="center">{row.phone}</TableCell>
                  <TableCell align="center">{row.ra}</TableCell>
                  <TableCell align="center">{row.situation}</TableCell>
                  <TableCell align="center">
                  <IconButton
                    id="user-menu-button"
                    aria-controls={openUser ? 'user-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openUser ? 'true' : undefined}
                    onClick={handleClick}
                  >
                    <MoreVertIcon />
                  </IconButton>
                  <Menu
                    id="user-menu"
                    anchorEl={anchorEl}
                    open={openUser}
                    onClose={handleCloseUser}
                    MenuListProps={{
                      'aria-labelledby': 'user-menu-button',
                    }}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'right',
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'right',
                    }}
                  >
                    <MenuItem 
                      onClick={() => {
                        handleCloseUser();
                        handleOpenEdit();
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
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>


      {/* Modal de Edição */}

      <Modal
        open={openEdit}
        onClose={handleCloseEdit}
        aria-labelledby="modal-edit-title"
        aria-describedby="modal-edit-description"
      >
        <Box 
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                     w-[400px] bg-white border-2 shadow-lg 
                     p-4 flex flex-col items-center justify-center space-y-4"
        >
          <Typography 
            id="modal-edit-title" 
            variant="h6" 
            component="h2" 
            className="w-full text-center mb-2"
            color='primary'
          >
            Editar usuário
          </Typography>
          <Typography 
            id="modal-edit-description" 
            className="w-full text-center mb-2"
            color='black'
          >
            Altere as informações do usuário conforme necessário.
          </Typography>
          
          <TextField
            required
            fullWidth
            id="Nome-edit"
            type="text"
            variant="outlined"
            size="small"
            placeholder='Nome*'
            className="w-full mb-2"
            defaultValue='Natasha Sophie Pereira'
          />
          
          <FormControl fullWidth className="mb-2">
            <InputLabel id="perfil-select-label-edit">{rows[0]?.role || 'Perfil'}</InputLabel>
            <Select
              labelId="perfil-select-label-edit"
              id="perfil-select-edit"
              value={age}
              label="Perfil"
              onChange={handleChange}
            >
              <MenuItem value={10}>Coordenador(a) Geral</MenuItem>
              <MenuItem value={20}>Coordenador(a) Pedagógico</MenuItem>
              <MenuItem value={30}>Aluno(a)</MenuItem>
            </Select>
          </FormControl>

          <TextField
            required
            fullWidth
            id="Matrícula-edit"
            type="number"
            variant="outlined"
            size="small"
            placeholder='Matrícula*'
            className="w-full mb-2"
            defaultValue="1234567"
          />

          <TextField
            required
            fullWidth
            id="E-mail-edit"
            type="email"
            variant="outlined"
            size="small"
            placeholder='E-mail*'
            className="w-full mb-2"
            defaultValue="natashasophie@unievangelica.edu.br"
          />

          <TextField
            required
            fullWidth
            id="Telefone-edit"
            type="number"
            variant="outlined"
            size="small"
            placeholder='Telefone*'
            className="w-full mb-2"
            defaultValue="61999572186"
          />

          <TextField
            required
            fullWidth
            id="Curso-edit"
            type="text"
            variant="outlined"
            size="small"
            placeholder='Curso*'
            className="w-full mb-2"
            defaultValue="Eng. de Software e ADS"
          />
          
          <Button 
            className="bg-primary text-white mt-2 w-full" 
            onClick={handleCloseEdit}
          >
            Salvar Alterações
          </Button>
        </Box>
      </Modal>
    </Box>
  );
}