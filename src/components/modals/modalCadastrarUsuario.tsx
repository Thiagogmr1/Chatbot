'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';

export type FormDataType = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  course: string;
  phone: string;
  ra: string;
};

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
            size="small"
            onChange={onChange}
            value={formData.name}
            placeholder='Nome*'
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
              <MenuItem value={'Coordenador(a) Geral'}>Coordenador(a) Geral</MenuItem>
              <MenuItem value={'Coordenador(a) Pedagógico'}>Coordenador(a) Pedagógico</MenuItem>
              <MenuItem value={'Aluno'}>Aluno(a)</MenuItem>
            </Select>
          </FormControl>

          <TextField
            required
            fullWidth
            name='ra'
            type="number"
            size="small"
            onChange={onChange}
            value={formData.ra}
            placeholder='Matrícula*'
          />

          <TextField
            required
            fullWidth
            name='email'
            type="email"
            size="small"
            onChange={onChange}
            value={formData.email}
            placeholder='E-mail*'
          />

          <TextField
            required
            fullWidth
            name='phone'
            type="tel"
            size="small"
            onChange={onChange}
            value={formData.phone}
            placeholder='Telefone*'
          />

          <TextField
            required
            fullWidth
            name='course'
            size="small"
            onChange={onChange}
            value={formData.course}
            placeholder='Curso*'
          />

          <TextField
            required
            fullWidth
            name='password'
            type="password"
            size="small"
            onChange={onChange}
            value={formData.password}
            placeholder='Senha*'
          />

          <TextField
            required
            fullWidth
            name='confirmPassword'
            type="password"
            size="small"
            onChange={onChange}
            value={formData.confirmPassword}
            placeholder='Confirmação de senha*'
          />

          <Button
            className="bg-primary w-full h-12"
            style={{
              background: 'rgb(16, 37, 83)',
              color: 'white',
              fontWeight: 'medium',
            }}
            type="submit"
          >
            Cadastrar
          </Button>
        </form>
      </Box>
    </Modal>
  );
}
