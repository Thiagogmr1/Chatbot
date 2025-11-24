'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { IMaskInput } from "react-imask";
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

export type FormDataType = {
  id?: number;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  phone: { id?: number; value: string }[];
  ra: { value: string; course?: string; class?: string | null; semester?: string | null }[];
  situation?: string;
};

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

type ModalCadastrarUsuarioProps = {
  open: boolean;
  onClose: () => void;
  formData: FormDataType;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSelect: (e: SelectChangeEvent<string>) => void;
  onSubmit: (e: React.FormEvent) => void;
};

export default function ModalCadastrarUsuario({
  open,
  onClose,
  formData,
  onChange,
  onSelect,
  onSubmit
}: ModalCadastrarUsuarioProps) {

  // Define o curso padrão ao abrir o modal
  React.useEffect(() => {
    if (open) {
      onChange({
        target: {
          name: "ra[0].course",
          value: "Engenharia de Software",
        },
      } as any);
    }
  }, [open]);

  // Variável para verificar se o formulário está completamente preenchido ou não
  const isFormIncomplete = !formData.name ||
    !formData.email ||
    !formData.role ||
    !formData.ra?.[0]?.course || 
    !formData.phone?.[0]?.value ||
    !formData.ra?.[0]?.value ||
    (formData.role !== 'STUDENT' && (!formData.password || !formData.confirmPassword));

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 
                   w-[400px] bg-white border-2 border-white shadow-lg
                   p-4 flex flex-col items-center justify-center space-y-4 gap-3"
      >
      <Box className="w-full flex items-center justify-between mb-2 relative">
        <Box className="w-8 h-8" />  
          <Typography
            variant="h6"
            fontWeight="bold"
            className="text-[rgb(16,37,83)]"
          >
            Cadastrar novo Usuário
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
          Preencha todos os campos para concluir o cadastro do usuário.
        </Typography>

        <form onSubmit={onSubmit} className="flex flex-col gap-3 w-full">

          <TextField
            required
            fullWidth
            name='name'
            type="text"
            size="small"
            onChange={onChange}
            value={formData.name}
            placeholder='Nome *'
          />

          <FormControl fullWidth>
            <InputLabel id="perfil-select-label">Cargo Universitário *</InputLabel>
            <Select
              required
              labelId="perfil-select-label"
              name='role'
              size='small'
              sx={{ padding: '5px' }}
              value={formData.role}
              onChange={onSelect}
              label='Cargo Universitário *'
            >    
              <MenuItem value="COORDINATOR">Coordenador(a) Geral</MenuItem>
              <MenuItem value="SUPERVISOR">Coordenador(a) Pedagógico</MenuItem>
              <MenuItem value="STUDENT">Aluno(a)</MenuItem>
            </Select>
          </FormControl>

          {/* Matrícula (ra[0].value) */}
          <TextField
            required
            fullWidth
            name='ra[0].value'
            type="text"
            size="small"
            onChange={onChange}
            value={formData.ra?.[0]?.value || ''}
            placeholder='Matrícula *'
          />

          <TextField
            required
            fullWidth
            name='email'
            type="email"
            size="small"
            onChange={onChange}
            value={formData.email}
            placeholder='E-mail *'
          />

          {/* Telefone (phone[0].value) */}
          <TextField
            required
            fullWidth
            size="small"
            placeholder='Telefone *'
            name="phone[0].value"
            value={formData.phone?.[0]?.value || ''}
            onChange={onChange}
            slotProps={{
              input: {
                inputComponent: TextMaskCustom as any,
              },
            }}
          />

          {/* Curso (ra[0].course) */}
          <TextField
            required
            fullWidth
            name='ra[0].course'
            type="text"
            size="small"
            onChange={onChange}
            value={formData.ra?.[0]?.course || ''}
            placeholder='Curso*'
          />

          {/* Senhas só para perfis diferentes de STUDENT */}
          {formData.role !== 'STUDENT' && (
            <>
              <TextField
                required
                fullWidth
                name="password"
                type="password"
                size="small"
                onChange={onChange}
                value={formData.password}
                placeholder="Senha *"
                className="w-full mb-2"
              />

              <TextField
                required
                fullWidth
                name="confirmPassword"
                type="password"
                size="small"
                onChange={onChange}
                value={formData.confirmPassword}
                placeholder="Confirmação de senha *"
                className="w-full mb-2"
              />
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
            Cadastrar
          </Button>
        </form>
      </Box>
    </Modal>
  );
}
