'use client';

import React from 'react';
import {
  Box, Modal, Typography, TextField, FormControl,
  InputLabel, Select, MenuItem, Button
} from '@mui/material';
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
  ra: { value: string; course_id: number; class?: string | null; semester?: string | null }[];
  situation?: string;
};

interface TextMaskCustomProps {
  onChange: any;
  name: string;
}

const TextMaskCustom = React.forwardRef<HTMLInputElement, TextMaskCustomProps>(
  function TextMaskCustom(props, ref) {
    const { onChange, ...other } = props;

    return (
      <IMaskInput
        {...other}
        inputRef={ref}
        // Função que define a máscara dinamicamente
        mask={[
          {
            mask: '(00) 0000-0000', // 10 dígitos
            maxLength: 14, // contando parênteses e hífen
          },
          {
            mask: '(00) 00000-0000', // 11 dígitos
            maxLength: 15,
          },
        ]}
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
  onSubmit: (e: React.FormEvent) => void;
};

export default function ModalCadastrarUsuario({
  open,
  onClose,
  formData,
  onChange,
  onSubmit
}: ModalCadastrarUsuarioProps) {

  // Define o curso padrão ao abrir o modal
  React.useEffect(() => {
    if (open) {
      onChange({
        target: {
          name: "ra[0].course_id",
          value: "",
        },
      } as any);
    }
  }, [open]);

  // Variável para verificar se o formulário está completamente preenchido ou não
  const isFormIncomplete = !formData.name ||
    !formData.email ||
    !formData.role ||
    !formData.ra?.[0]?.course_id || 
    !formData.phone?.[0]?.value ||
    !formData.ra?.[0]?.value ||
    (formData.role !== 'STUDENT' && (!formData.password || !formData.confirmPassword));

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: { xs: '90%', sm: 500, md: 600 }, // responsivo: 90% no mobile, 500px small, 600px médio+
            maxHeight: '90vh', // garante que nunca ultrapasse 90% da tela
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            overflowY: 'auto', // adiciona scroll se o conteúdo for maior que maxHeight
          }}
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
              onChange={onChange as any}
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
            inputProps={{ maxLength: 7, pattern: "\\d*" }} // Limita a matrícula a apenas 7 dígitos numéricos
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

          {/* Curso (ra[0].course_id) */}
          <FormControl fullWidth>
            <InputLabel id="course-select-label">Curso *</InputLabel>
            <Select
              required
              labelId="course-select-label"
              name='ra[0].course_id'
              size='small'
              sx={{ padding: '5px' }}
              value={formData.ra?.[0]?.course_id || ''}
              onChange={onChange as any}
              label='Curso *'
            >    
              <MenuItem value={1}>Geral</MenuItem>
              <MenuItem value={2}>Engenharia Civil</MenuItem>
              <MenuItem value={3}>Engenharia de Software</MenuItem>
              <MenuItem value={4}>Engenharia Elétrica</MenuItem>
              <MenuItem value={5}>Engenharia Mecânica</MenuItem>
            </Select>
          </FormControl>

          {/* Senhas só para perfis diferentes de STUDENT; só aparece se o usuário já estiver informado alguma role*/}
          {formData.role && formData.role !== 'STUDENT' && (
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
