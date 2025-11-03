'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import { IMaskInput } from "react-imask";

export type FormDataType = {
  id?: number;
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  cpf: string;
  role: string;
  phone: { value: string }[]; 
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

// Componente adaptado para funcionar como input customizado
const TextMaskCpfCustom = React.forwardRef<HTMLInputElement, any>(
  function TextMaskCpfCustom(props, ref) {
    const { onChange, ...other } = props;
    return (
      <IMaskInput
        {...other}
        mask="000.000.000-00"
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

  // Variável para verificar se o formulário está completamente preenchido ou não
  const isFormIncomplete = !formData.name ||
    !formData.email ||
    !formData.role ||
    !formData.ra?.[0]?.course || 
    !formData.phone?.[0]?.value ||
    !formData.ra?.[0]?.value ||
    !formData.cpf ||
    (formData.role !== 'STUDENT' && (!formData.password || !formData.confirmPassword));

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
          Cadastrar novo Usuário
        </Typography>

        <Typography className="w-full text-center mb-2 text-gray-600">
          Preencha todos os campos para concluir o cadastro do usuário.
        </Typography>

        <form onSubmit={onSubmit} className="flex flex-col gap-3 w-full">

          <TextField
            required
            fullWidth
            name='name'
            type="string"
            size="small"
            onChange={onChange}
            value={formData.name}
            placeholder='Nome *'
          />

          <FormControl fullWidth>
            <InputLabel id="perfil-select-label">Perfil</InputLabel>
            <Select
              labelId="perfil-select-label"
              name='role'
              value={formData.role}
              onChange={onSelect}
              label="Perfil"
            >
              <MenuItem value="COORDINATOR">Coordenador(a) Geral</MenuItem>
              <MenuItem value="SUPERVISOR">Coordenador(a) Pedagógico</MenuItem>
              <MenuItem value="STUDENT">Aluno(a)</MenuItem>
            </Select>
          </FormControl>

          {/* CPF */}
          <TextField
            required
            fullWidth
            size="small"
            label="CPF"
            name="cpf"
            value={formData.cpf || ''}
            onChange={onChange}
            slotProps={{
              input: {
                inputComponent: TextMaskCpfCustom as any,
              },
            }}
          />

          {/* Matrícula (ra[0].value) */}
          <TextField
            required
            fullWidth
            name='ra[0].value'
            type="string"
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
            label="Telefone"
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
            type="string"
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
