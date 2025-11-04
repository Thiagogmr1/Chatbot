'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material/Select';
import type { FormDataType } from '../../components/modals/modalCadastrarUsuario';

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
  onSubmit
}: ModalEditarUsuarioProps) {
  const [editPassword, setEditPassword] = React.useState(false);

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

        <form onSubmit={onSubmit} className="flex flex-col gap-3 w-full">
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
            >
              <MenuItem value="COORDINATOR">Coordenador(a) Geral</MenuItem>
              <MenuItem value="SUPERVISOR">Coordenador(a) Pedagógico</MenuItem>
              <MenuItem value="STUDENT">Aluno(a)</MenuItem>
            </Select>
          </FormControl>

          <TextField
            required
            fullWidth
            name='ra'
            type="number"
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

          <TextField
            required
            fullWidth
            name='phone'
            type="tel"
            size="small"
            onChange={onChange}
            value={formData.phone?.[0]?.value || ''}
            placeholder='Telefone'
          />

          <TextField
            required
            fullWidth
            name='course'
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