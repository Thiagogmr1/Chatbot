'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { FormDataType } from '../../components/modals/modalCadastrarUsuario';
import { IMaskInput } from "react-imask";
import Swal from 'sweetalert2';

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
  onSubmit: (e: React.FormEvent) => void;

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
  const [localPhone, setLocalPhone] = React.useState(formData.phone?.[0]?.value || '');

  // Sincroniza localPhone sempre que o modal abre ou formData.phone muda
  React.useEffect(() => {
    setLocalPhone(formData.phone?.[0]?.value || '');
  }, [formData.phone, open]);
  
  // --- SUBMIT com validações ---
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validação de telefone
    const phoneDigits = localPhone.replace(/\D/g, ''); // remove máscara
    if (phoneDigits.length !== 11) {
      Swal.fire({
        icon: 'error',
        title: 'Telefone inválido',
        text: 'O número de telefone deve conter exatamente 11 dígitos.',
        confirmButtonColor: '#102753',
        width: '450px',
        showConfirmButton: false,
      });
      return;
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

    // Atualiza o estado pai com o telefone limpo (sem máscara)
    const phoneEvent = {
      target: {
        name: 'phone[0].value',
        value: phoneDigits,
      },
    } as unknown as React.ChangeEvent<HTMLInputElement>;

    onChange(phoneEvent);

    // Se tudo estiver certo, chama o onSubmit original
    onSubmit(e);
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
  !formData.phone?.[0]?.value ||
  !formData.ra?.[0]?.value ||
  (formData.role !== 'STUDENT' && editPassword && (!formData.password || !formData.confirmPassword));

  React.useEffect(() => {
    if (!open) {
      setEditPassword(false);
    }
  }, [open]);


  return (
    <Modal open={open} onClose={onClose}>
      <Box
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                   w-[400px] bg-white border-2 border-white shadow-lg
                   p-4 flex flex-col items-center justify-center space-y-4 gap-3"
      >
        <Typography
          variant="h6"
          className="w-full text-center mb-2 text-[rgb(16,37,83)]"
        >
          Editar Usuário
        </Typography>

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
            <InputLabel id="perfil-select-label">Perfil</InputLabel>
            <Select
              labelId="perfil-select-label"
              name='role'
              value={formData.role}
              onChange={onSelect}
              label="Perfil"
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
            type="number"
            size="small"
            onChange={(e) => {
              const fakeEvent = {
                target: { name: 'ra[0].value', value: e.target.value }
              } as unknown as React.ChangeEvent<HTMLInputElement>;
              onChange(fakeEvent);
            }}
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

          <TextField
            required
            fullWidth
            name="phone[0].value"
            type="tel"
            size="small"
            value={localPhone}
            onChange={(e) => setLocalPhone(e.target.value)}
            placeholder='Telefone'
            slotProps={{
              input: {
                inputComponent: TextMaskCustom as any,
              },
            }}
          />

          <TextField
            required
            fullWidth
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