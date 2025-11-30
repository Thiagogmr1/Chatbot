'use client';

import React, { useState } from 'react';
import {
  IconButton, Button, Box, Menu, MenuItem,
  Card, ListItemIcon, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Paper,
  Switch, FormControlLabel, Typography, FormControl,
  InputLabel, Select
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
import NavBar from 'layout/navBar/navBar';
import filtrarUsuarios from "../../utils/Filtros/filtroUsuarios";
import type { User, Phone } from 'types/domain';

export default function Cadastro() {
  // Estados de controle
  const [openCadastrar, setOpenCadastrar] = useState(false);
  const [openEditar, setOpenEditar] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<{ [id: number]: boolean }>({});
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  // Aceita qualquer tipo de usuário retornado pelos filtros (User, FormDataType, UserType, etc.)
  const [menuUser, setMenuUser] = useState<any>(null);
  const [page, setPage] = useState(0);
  const [situationFilter, setSituationFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE' | 'DELETED'>('ALL');
  const [rowsPerPage] = useState(6);

  // Função para buscar usuários
  const fetchUsers = async () => {
    const userString = localStorage.getItem('user');
    const user = userString ? JSON.parse(userString) : null;
    const token = user?.token || '';
  
    try {
      let allUsers: any[] = [];
      let page = 1;
      let hasMore = true;
  
      while (hasMore) {
        const response = await axios.get(
          `http://localhost:3001/admin/users?page=${page}&limit=10`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
  
        const data = response.data.data;
        if (data.length === 0) {
          hasMore = false;
        } else {
          allUsers = [...allUsers, ...data];
          page++;
        }
      }
  
      const sorted = allUsers.sort((a, b) => {
        const aDeleted = a.situation === 'DELETED';
        const bDeleted = b.situation === 'DELETED';
        return Number(aDeleted) - Number(bDeleted);
      });
  
      setUsers(sorted);
  
      const statusMap = sorted.reduce((acc: any, u: any) => {
        acc[u.id] = !u.situation || u.situation === 'ACTIVE';
        return acc;
      }, {});
  
      setSelectedUsers(statusMap);
  
    } catch (err) {
      console.error('Erro ao buscar usuários:', err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Estado para armazenar os usuários cadastrados
  const [users, setUsers] = useState<FormDataType[]>([]);

  // Função para buscar usuários
  const [searchTerm, setSearchTerm] = useState('');
  const filteredUsers = filtrarUsuarios(users, searchTerm).filter(user => {
    if (situationFilter === 'ALL') return true;
    return user.situation === situationFilter;
  });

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

    // SE FOR CAMPO SIMPLES (name, email, password)
    if (!name.includes('.') && !name.includes('[')) {
      setFormDataEditar(prev => ({
        ...prev,
        [name]: value
      }));
      return;
    }

    // CAMPOS ANINHADOS (ra[0].value, phone[1].value)
    setFormDataEditar(prev => {
      const newData = { ...prev };
      const path = name
        .replace(/\[(\d+)\]/g, '.$1')
        .split('.');

      let current: any = newData;
      for (let i = 0; i < path.length - 1; i++) {
        const key = path[i];
        if (!(key in current)) {
          current[key] = isNaN(Number(path[i + 1])) ? {} : [];
        }
        current = current[key];
      }

      current[path[path.length - 1]] = value;
      return newData;
    });
  };

  // Função para formatar Telefone (XX) XXXXX-XXXX
  const formatPhone = (phone: string) => {
    return phone.replace(/\D/g, '') // Remove tudo o que não é número
      .replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  };

  // Tipo ampliado para evitar erro ao receber instâncias que não incluem todos os campos de User/FormDataType
  const handleClick = (event: React.MouseEvent<HTMLElement>, user: any) => {
    setAnchorEl(event.currentTarget);
    setMenuUser(user); // ← salva o usuário do botão clicado
  };

  const handleSelectCadastrar = (e: SelectChangeEvent<string>) =>
    setFormDataCadastrar({ ...formDataCadastrar, [e.target.name]: e.target.value });

  const handleSelectEditar = (e: SelectChangeEvent<string>) =>
    setFormDataEditar({ ...formDataEditar, [e.target.name]: e.target.value });

  const [, setUserToEdit] = useState<FormDataType | null>(null);

  const handleEditarUsuario = (usuario: FormDataType | User) => {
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
  
      // Atualiza a lista de usuários
      await fetchUsers();
  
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

  const handleSubmitEditar = async (e: React.FormEvent, editedPhonesFromModal: { id?: number; value: string }[]) => {
    e.preventDefault();

    const editedPhones = editedPhonesFromModal.map(p => ({
      id: p.id ?? null,
      value: p.value.replace(/\D/g, "")
    }));

    const userString = localStorage.getItem("user");
    const user = userString ? JSON.parse(userString) : null;
    const token = user?.token || "";

    if (!token) {
      console.error("Token não encontrado");
      return;
    }

    try {
      // ======================================================
      // 1) PUT USER
      // ======================================================
      const originalUser = users.find(u => u.id === formDataEditar.id);
      const oldRole = originalUser?.role;
      
      // Detecta se mudou de aluno para acadêmico
      const roleChangedFromStudentToAcademic =
        oldRole === "STUDENT" && ["COORDINATOR", "SUPERVISOR"].includes(formDataEditar.role);

      if (roleChangedFromStudentToAcademic && !formDataEditar.password) {
        Swal.fire({
          icon: "error",
          title: "Erro!",
          text: "É necessário fornecer uma senha para usuários com o cargo de Coordenador.",
          confirmButtonColor: "#102753",
          width: "450px",
        });
        return;
      }

      const payload = {
        user: {
          name: formDataEditar.name,
          email: formDataEditar.email,
          ra: formDataEditar.ra?.[0]?.value || "",
          role: formDataEditar.role,
          ...(editPassword || roleChangedFromStudentToAcademic ? { password: formDataEditar.password } : {})
        },
      };
  
      // incluir senha somente se o usuário estiver alterando
      if (editPassword && formDataEditar.password) {
        payload.user.password = formDataEditar.password;
      }
  
      console.log("Payload enviado:", payload);
  
      await fetch(`http://localhost:3001/update/${formDataEditar.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      // ======================================================
      // 2) TELEFONES
      // ======================================================

      // Telefone que existiam no banco antes da edição
      const telefonesOriginais = originalUser?.phone || [];

      // Telefones novos (sem id)
      const novosTelefones = editedPhones.filter(p => !p.id);

      // Telefones editados (existem mas o value mudou)
      const telefonesEditados = editedPhones.filter((edited) => {
        if (!edited.id) return false;

        const original = telefonesOriginais.find(t => t.id === edited.id);

        return original && original.value !== edited.value;
      });

      // Telefones removidos (existiam antes e não estão mais)
      const telefonesRemovidos = telefonesOriginais.filter(
        (orig) => !editedPhones.some((p) => p.id === orig.id)
      );

      // Criar novos
      for (const novo of novosTelefones) {
        await fetch(`http://localhost:3001/phones`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            userId: formDataEditar.id,
            value: novo.value,
          }),
        });
      }

      // Editar existentes
      for (const editado of telefonesEditados) {
        await fetch(`http://localhost:3001/phones/${editado.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            phoneId: editado.id,
            userId: formDataEditar.id,
            value: editado.value,
          }),
        });
      }

      // Remover deletados
      for (const removido of telefonesRemovidos) {
        await fetch(`http://localhost:3001/phones/${removido.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      // ======================================================
      // 3) REFRESH USERS
      // ======================================================
      await fetchUsers();

      // ======================================================
      // 4) FEEDBACK
      // ======================================================
      Swal.fire({
        icon: "success",
        iconColor: "#102753",
        title: "Sucesso!",
        text: "Usuário atualizado com sucesso.",
        confirmButtonText: "OK",
        confirmButtonColor: "#102753",
        width: "450px",
      });

      setOpenEditar(false);
      setEditPassword(false);

      console.log("Usuário editado com sucesso");

    } catch (error) {
      console.error("Erro na edição:", error);
    }
  };
  
  const handleToggleSituacao = async (userId: number, currentValue: boolean) => {
    const newStatus = !currentValue;

    // Pop-up de confirmação
    const action = newStatus ? 'ativar' : 'inativar';
    const user = users.find(u => u.id === userId);
    const confirmResult = await Swal.fire({
      title: `Deseja ${action} este usuário?`,
      html: `Tem certeza que deseja ${action} o usuário <strong style="color:#102553;">${user?.name || ''}</strong>? Essa ação é <strong>IRREVERSÍVEL</strong>.`,
      confirmButtonText: `Sim, ${action}!`,
      confirmButtonColor: "#102553",
      icon: "warning",
      iconColor: "#102553",
      showCancelButton: true,
      cancelButtonText: "Cancelar",
      width: '450px',
      didOpen: () => {
        const confirmBtn = Swal.getConfirmButton();
        if (confirmBtn) confirmBtn.style.width = "140px";
        const cancelBtn = Swal.getCancelButton();
        if (cancelBtn) cancelBtn.style.width = "140px";
      },
    });
    if (!confirmResult.isConfirmed) {
      return; // Usuário cancelou a ação
    }
  
    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
  
      await axios.patch(
        `http://localhost:3001/delete/${userId}`,
        { situation: newStatus ? 'ACTIVE' : 'INACTIVE' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Atualiza o estado local
      setSelectedUsers((prev) => ({ ...prev, [userId]: newStatus }));

      // Atualiza lista (reordena baseado no sorting)
      await fetchUsers();

    // Pop-up de sucesso após atualização
    await Swal.fire({
      title: 'Sucesso!',
      text: `Usuário ${user?.name || ''} foi ${newStatus ? 'ativado' : 'inativado'} com sucesso.`,
      icon: 'success',
      iconColor: '#102553',
      confirmButtonColor: '#102553',
      confirmButtonText: 'OK',
      width: '450px',
    });
  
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
    <Box className="pt-[59px]">
      {/* Navbar */}
      <NavBar type="admin" />

      {/* Card de boas-vindas */}
      <Card className={style.cardBemVindo}>
        <Box className="flex-1">
          <h1 className="text-lg font-extrabold mb-1">Bem-vindo(a) à Central de Cadastro!</h1>
          <p className="text-sm font-normal text-[#4B5563]">
            Aqui, você pode gerenciar todos os usuários do sistema, adicionando, removendo ou alterando seus níveis de acesso de forma rápida e segura.
          </p>
        </Box>
        <Button
          onClick={() => setOpenCadastrar(true)}
          sx={{ 
            backgroundColor: 'rgb(16, 37, 83)', borderRadius: '8px', color: 'white',
            minWidth: { xs: 50, md: 70 },  // 50px mobile, 70px desktop
            height: { xs: 40, md: 50 },
            padding: { xs: '0 12px', md: '0 16px' } 
          }}
          >
          <AddIcon />
        </Button>
      </Card>

      {/* Card de usuários cadastrados */}
      <Card className={style.cardUsuariosCadastrados}>
        <div className="flex items-center mb-2 md:mb-0">
          <h1 className="text-lg font-extrabold whitespace-nowrap mr-3">Usuários cadastrados</h1>
          <div className="flex items-center justify-center bg-primary text-white h-7 rounded-md px-2 min-w-[28px]">{filteredUsers.length}</div>
        </div>
        <input
          type="search"
          placeholder="Buscar por nome ou matrícula"
          className="w-full md:w-[40%] bg-gray-100 p-2 border border-gray-200 rounded-lg text-sm"
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setPage(0)}}
        />
        <FormControl variant="outlined" size="small" sx={{ width: '100%', mt: { xs: 1, md: 0 }, maxWidth: { md: '150px' } }}>
        <InputLabel>Situação</InputLabel>
        <Select
          value={situationFilter}
          onChange={(e) => {
            setSituationFilter(e.target.value as 'ALL' | 'ACTIVE' | 'DELETED');
            setPage(0);
          }}
          label="Situação"
        >
          <MenuItem value="ALL">Todos</MenuItem>
          <MenuItem value="ACTIVE">Ativos</MenuItem>
          <MenuItem value="DELETED">Deletados</MenuItem>
        </Select>
      </FormControl>
    </Card>

      {/* Tabela */}
      <div className="m-2 md:m-[2%] overflow-x-auto">
        <TableContainer component={Paper}>
          <Table aria-label="tabela de usuários" className="overflow-x-auto" sx={{ tableLayout: 'fixed', width: '100%' }}>
            <TableHead>
              <TableRow>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Nome</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 150 }, overflow: 'hidden', textOverflow: 'ellipsis' }}>Cargo Universitário</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 150 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>E-mail</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Curso</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Telefone</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Matrícula</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 120 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>Situação</TableCell>
                <TableCell align="center" sx={{ fontWeight: 'bold', minWidth: { xs: 100, sm: 120 } }}>Ações</TableCell>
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
              filteredUsers
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((user) => (
                <TableRow key={user.email}>
                  <TableCell align="center" sx={{ minWidth: { xs: 100, md: 150 }, maxWidth: { xs: 120, md: 150 } }}>
                    <Box
                    sx={{
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "normal"
                    }}
                    >
                      {user.name}
                    </Box>
                  </TableCell>

                  <TableCell align="center"
                    sx={{
                      minWidth: { xs: 100, md: 150 },
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >{roleLabels[user.role] || user.role}</TableCell>

                  <TableCell align="center"
                    sx={{
                      minWidth: { xs: 150, md: 150 },
                      maxWidth: 200,
                      whiteSpace: 'normal',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      wordBreak: 'break-word',
                    }}
                  >{user.email}</TableCell>

                  <TableCell align="center"
                    sx={{
                      minWidth: { xs: 120, md: 120 },
                      maxWidth: { xs: 120, md: 120 },
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'normal'
                    }}
                  >{user.ra?.[0]?.course || '-'}</TableCell>

                  <TableCell align="center"
                    sx={{
                      minWidth: { xs: 80, md: 100 },
                      maxWidth: 120,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >  {user.phone && user.phone.length > 0 ? (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
                      {user.phone.slice(0, 1).map((p: Phone, index: number) => (
                        <span
                          key={index}
                          style={{
                            fontSize: "14px",
                            lineHeight: "18px",
                          }}
                        >
                          {formatPhone(p.value)}
                        </span>
                      ))}

                      {user.phone.length > 1 && (
                        <span style={{ fontSize: "12px", color: "#666", marginTop: "3px" }}>
                          +{user.phone.length - 1} telefone(s)
                        </span>
                      )}
                    </div>
                  ) : (
                    <span style={{ color: "#999" }}>—</span>
                  )}</TableCell>

                  <TableCell align="center"
                    sx={{
                      minWidth: { xs: 80, md: 120 },
                      maxWidth: 150,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >{user.ra?.[0]?.value || '-'}</TableCell>

                  <TableCell align="center"
                    sx={{
                      minWidth: { xs: 100, md: 120 },
                      maxWidth: 120,
                      overflow: 'hidden',
                      textOverflow: 'clip',
                      whiteSpace: 'nowrap'
                    }}
                  >
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!selectedUsers[user.id!]}
                        onChange={() =>
                          handleToggleSituacao(user.id!, !!selectedUsers[user.id!])
                        }
                        disabled={user.situation === 'DELETED' || user.role === 'ADMIN'} // desativa o switch se o usuário estiver deletado ou se for ADMIN
                        sx={{
                          transform: { xs: 'scale(0.8)', md: 'scale(1)' },

                          '& .MuiSwitch-switchBase.Mui-checked': {
                            color: '#102753',
                          },
                          '& .MuiSwitch-switchBase.Mui-disabled .MuiSwitch-thumb': {
                            backgroundColor: '#9CA3AF',
                          },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                            backgroundColor: '#102753',
                          },
                          '& .MuiSwitch-switchBase.Mui-disabled': {
                            color: '#9CA3AF',
                          },
                          '& .MuiSwitch-switchBase.Mui-disabled + .MuiSwitch-track': {
                            backgroundColor: '#D1D5DB',
                            opacity: 1,
                          },
                          '& .MuiSwitch-track': {
                            opacity: 1,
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
                        fontSize: { xs: '0.75rem', md: '0.875rem' },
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
                  
                  <TableCell align="center" sx={{ minWidth: { xs: 80, md: 80 }, maxWidth: { xs: 80, md: 80 } }}>
                    <IconButton size="small" onClick={(e) => handleClick(e, user)} disabled={user.situation === 'DELETED'}>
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
                      PaperProps={{
                        sx: {
                          boxShadow: '0px 2px 8px rgba(0,0,0,0.25)',
                        },
                      }}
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
                  filteredUsers.length
                )} de ${filteredUsers.length}`}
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
                  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);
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
                      Math.min(prev + 1, Math.ceil(filteredUsers.length / rowsPerPage) - 1)
                    )
                  }
                  disabled={page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1}
                  sx={{ minWidth: 32, borderColor: '#102753', color: '#102753' }}
                >
                  ›
                </Button>

                {/* Ir para o fim */}
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() =>
                    setPage(Math.ceil(filteredUsers.length / rowsPerPage) - 1)
                  }
                  disabled={page >= Math.ceil(filteredUsers.length / rowsPerPage) - 1}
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