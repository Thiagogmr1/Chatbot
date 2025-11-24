'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button, IconButton
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { FormDataType } from '../../components/modals/modalCadastrarUsuario';
import { IMaskInput } from "react-imask";
import Swal from 'sweetalert2';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import AddIcon from '@mui/icons-material/Add';
import InputAdornment from '@mui/material/InputAdornment';

// Componente adaptado para funcionar como input customizado
const TextMaskCustom = React.forwardRef<HTMLInputElement, any>(
  function TextMaskCustom(props, ref) {
    const { onChange, ...other } = props;

    return (
      <IMaskInput
        {...other}
        mask="(00) 00000-0000"
        inputRef={ref}
        onAccept={(value: any) =>
          onChange({ target: { name: props.name, value } })
        }
        overwrite
      />
    );
  }
);

type ModalEditarUsuarioProps = {
  open: boolean;
  onClose: () => void;
  formData: FormDataType;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelect: (e: SelectChangeEvent<string>) => void;
  onSubmit: (e: React.FormEvent, phones: { id?: number; value: string }[]) => void;

  editPassword: boolean;
  setEditPassword: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function ModalEditarUsuario({
  open,
  onClose,
  formData,
  onChange,
  onSelect,
  onSubmit,
  editPassword,
  setEditPassword,
}: ModalEditarUsuarioProps) {

  // --- ESTADO LOCAL PARA TELEFONE ---
  const [localPhones, setLocalPhones] = React.useState<{ id?: number; value: string }[]>([]);

  // Sincroniza localPhone sempre que o modal abre ou formData.phone muda
  React.useEffect(() => {
    const phones = formData.phone?.map(p => ({
      id: p.id,
      value: p.value
    })) || [{ value: '' }];
  
    setLocalPhones(phones);
  }, [formData.phone, open]);

  // Adiciona um novo campo de telefone
  const handleAddPhone = () => {
    setLocalPhones([...localPhones, { value: '' }]);
  };

  // Remove um campo de telefone
  const handleRemovePhone = (index: number) => {
    setLocalPhones(prev => prev.filter((_, i) => i !== index));
  };

  // Atualiza o valor de um telefone específico enquanto digita
  const handleChangePhone = (index: number, value: string) => {
    setLocalPhones(prev =>
      prev.map((p, i) =>
        i === index ? { ...p, value } : p
      )
    );
  };

  // --- SUBMIT com validações ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validação de telefone
    for (const phone of localPhones) {
      const phoneDigits = phone.value.replace(/\D/g, '');
      if (phoneDigits.length !== 11) {
        Swal.fire({
          icon: 'error',
          title: 'Telefone inválido',
          text: 'Todos os telefones devem ter exatamente 11 dígitos.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
        return;
      }
    }

    // Validação de e-mail duplicado
    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';

      const response = await axios.get('http://localhost:3001/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const users: { id?: string | number; email?: string }[] = response?.data?.data ?? [];
      const currentId = formData.id != null ? String(formData.id) : undefined;
      const emailDuplicado = users.some(
        u => u.email === formData.email && (!currentId || String(u.id ?? '') !== currentId)
      );
      if (emailDuplicado) {
        Swal.fire({
          icon: 'error',
          title: 'E-mail já cadastrado',
          text: 'Esse e-mail já está cadastrado para outro usuário.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
        return;
      }
    } catch (err) {
      console.error('Falha ao validar e-mail duplicado', err);
    }

    // Validação de senha (apenas se for campo de senha)
    if (editPassword && formData.role !== 'STUDENT') {
      if (!formData.password || !formData.confirmPassword) {
        Swal.fire({
          icon: 'error',
          title: 'Campos obrigatórios',
          text: 'Preencha a nova senha e a confirmação.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        Swal.fire({
          icon: 'error',
          title: 'Senhas diferentes',
          text: 'As senhas informadas não coincidem.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
        return;
      }

      if (formData.password.length < 6) {
        Swal.fire({
          icon: 'error',
          title: 'Senha muito curta',
          text: 'A senha deve ter no mínimo 6 caracteres.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
        return;
      }
    }

    // Validação de telefone duplicado
    try {
      const userString = localStorage.getItem('user');
      const user = userString ? JSON.parse(userString) : null;
      const token = user?.token || '';
    
      const response = await axios.get('http://localhost:3001/admin/users', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const users: { id?: string | number; phone?: { value?: string }[] }[] = response?.data?.data ?? [];
      const currentId = formData.id != null ? String(formData.id) : undefined;
      const phoneDuplicado = users.some(u =>
        String(u.id ?? '') !== currentId &&
        u.phone?.some(up =>
          localPhones.some(p =>
            up.value === p.value.replace(/\D/g, '')
          )
        )
      );

      if (phoneDuplicado) {
        Swal.fire({
          icon: 'error',
          title: 'Telefone já cadastrado',
          text: 'Esse telefone já está cadastrado para outro usuário.',
          confirmButtonColor: '#102753',
          width: '450px',
        });
        return;
      }
    } catch (err) {
      console.error('Falha ao validar telefone duplicado', err);
    }

    // Se tudo estiver certo, chama o onSubmit original
    onSubmit(e, localPhones);
  };

  // --- Reset do estado de senha ao fechar ---
  React.useEffect(() => {
    if (!open) {
      setEditPassword(false);
    }
  }, [open]);

  // Variável para verificar se o formulário está completamente preenchido ou não
  const isFormIncomplete = !formData.name ||
  !formData.email ||
  !formData.role ||
  !formData.ra?.[0]?.course ||
  !localPhones.every(p => p.value.trim() !== '') ||
  !formData.ra?.[0]?.value ||
  (formData.role !== 'STUDENT' && editPassword && (!formData.password || !formData.confirmPassword));

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                   w-[400px] bg-white border-2 border-white shadow-lg
                   p-4 flex flex-col items-center justify-center space-y-4 gap-2"
      >
      <Box className="w-full flex items-center justify-between mb-2 relative">
        <Box className="w-8 h-8" />  
          <Typography
            variant="h6"
            fontWeight="bold"
            className="text-[rgb(16,37,83)]"
          >
            Editar Usuário
          </Typography>

          <IconButton 
            onClick={onClose} 
            size="small"
            className="absolute right-0 top-0"
          >
            <CloseIcon />
          </IconButton>
        </Box>

      <Typography className="w-full text-center mb-2 text-gray-600">
        Atualize as informações necessárias e salve as alterações.
      </Typography>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full">
          <TextField
            required
            fullWidth
            name='name'
            size="small"
            onChange={onChange}
            value={formData.name}
            placeholder='Nome'
          />
          
          <FormControl fullWidth>
            <InputLabel id="perfil-select-label">Cargo Universitário</InputLabel>
            <Select
              required
              labelId="perfil-select-label"
              name='role'
              size="small"
              value={formData.role}
              onChange={onSelect}
              label='Cargo Universitário'
              disabled={formData.role === 'ADMIN'}
            >
              <MenuItem value="COORDINATOR">Coordenador(a) Geral</MenuItem>
              <MenuItem value="SUPERVISOR">Coordenador(a) Pedagógico</MenuItem>
              <MenuItem value="STUDENT">Aluno(a)</MenuItem>
              {/* Somente exibe a opção ADMIN se o usuário já for ADMIN; opção não editável */}
              {formData.role === 'ADMIN' && (
                <MenuItem value="ADMIN" disabled>Administrador</MenuItem>
              )}
            </Select>
          </FormControl>

          <TextField
            required
            fullWidth
            name='ra[0].value'
            type="text"
            size="small"
            onChange={onChange}
            value={formData.ra?.[0]?.value || ''}
            placeholder='Matrícula'
          />

          <TextField
            required
            fullWidth
            name='email'
            type="email"
            size="small"
            onChange={onChange}
            value={formData.email}
            placeholder='E-mail'
          />

          {localPhones.map((phone, index) => (
            <Box key={index} display="flex" alignItems="center" gap={1}>
              <Box flexGrow={1}>
                <TextField
                  required
                  fullWidth
                  type="tel"
                  size="small"
                  value={phone.value}
                  placeholder="Telefone"
                  onChange={(e) => handleChangePhone(index, String(e.target.value))}
                  slotProps={{
                    input: {
                      inputComponent: TextMaskCustom as any,
                      name: `phone-${index}`,
                      onChange: (e: any) => handleChangePhone(index, e.target.value),
                      endAdornment: (
                        <InputAdornment position="end">
                          {index === localPhones.length - 1 && (
                            <IconButton onClick={handleAddPhone} edge="end" color="primary" sx={{ borderRadius: 0 }}>
                              <AddIcon />
                            </IconButton>
                          )}
                        </InputAdornment>
                      ),
                    },
                  }}
                />
              </Box>

              {localPhones.length > 1 && (
                <IconButton onClick={() => handleRemovePhone(index)} color="error">
                  <CloseIcon />
                </IconButton>
              )}
            </Box>
          ))}

          <TextField
            required
            fullWidth
            disabled
            sx={{ color: 'primary.main' }}
            name='ra[0].course'
            size="small"
            onChange={onChange}
            value={formData.ra?.[0]?.course || ''}
            placeholder='Curso'
          />
          {formData.role !== 'STUDENT' && (
            <>
              {!editPassword ? (
                <Button
                  variant="outlined"
                  fullWidth
                  color="primary"
                  style={{ height: '40px' }}
                  onClick={() => setEditPassword(true)}
                >
                  Editar Senha
                </Button>
              ) : (
                <>
                  <TextField
                    fullWidth
                    name="password"
                    type="password"
                    size="small"
                    onChange={onChange}
                    value={formData.password || ''}
                    placeholder="Nova senha"
                  />
                  <TextField
                    fullWidth
                    name="confirmPassword"
                    type="password"
                    size="small"
                    onChange={onChange}
                    value={formData.confirmPassword || ''}
                    placeholder="Confirmar nova senha"
                  />
                  <Button
                    variant="outlined"
                    fullWidth
                    style={{ height: '40px' }}
                    onClick={() => setEditPassword(false)}
                    color="inherit"
                  >
                    Cancelar
                  </Button>
                </>
              )}
            </>
          )}
          
          <Button
            className="bg-primary w-full h-12"
            style={{
              background: 'rgb(16, 37, 83)',
              color: 'white',
              fontWeight: '500',
            }}
            type="submit"
            disabled={isFormIncomplete}
            sx={{
              opacity: isFormIncomplete ? 0.5 : 1,
              cursor: isFormIncomplete ? 'not-allowed' : 'pointer',
            }}
          >
            Salvar Alterações
          </Button>
        </form>
      </Box>
    </Modal>
  );
}