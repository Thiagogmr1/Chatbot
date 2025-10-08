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
  cpf: string;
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
  // Variável para identificar se o formulário não está completamente preenchido
  const isFormIncomplete = !formData.name ||
    !formData.email ||
    !formData.role ||
    !formData.course ||
    !formData.phone ||
    !formData.ra ||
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
            <MenuItem value="COORDINATOR">Coordenador(a) Geral</MenuItem>
            <MenuItem value="SUPERVISOR">Coordenador(a) Pedagógico</MenuItem>
            <MenuItem value="STUDENT">Aluno(a)</MenuItem>
            </Select>
          </FormControl>

          <TextField
            required
            fullWidth
            name='cpf'
            type="string"
            size="small"
            onChange={onChange}
            value={formData.cpf}
            placeholder='CPF*'
          />

          <TextField
            required
            fullWidth
            name='ra'
            type="string"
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
            type="string"
            size="small"
            onChange={onChange}
            value={formData.phone}
            placeholder="Telefone*"
          />

          <TextField
            required
            fullWidth
            name='course'
            type="string"
            size="small"
            onChange={onChange}
            value={formData.course}
            placeholder='Curso*'
          />

          {/* Condicional: os campos de "Senha" e de "Confirmar Senha" só aparecem caso o perfil do usuário seja diferente de "Aluno".*/}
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
                placeholder="Senha*"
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
                placeholder="Confirmação de senha*"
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
            
            // Manter o botão desabilitado enquanto os campos obrigatórios não estiverem preenchidos
            disabled={isFormIncomplete}

            // Deixar o botão semi-transparente enquanto os campos obrigatórios não estiverem preenchidos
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
