// src/app/components/MensagemAluno/DetalhesDoAluno.tsx
import React from "react";
import type { Aluno } from "../types/legacy";

interface Props {
  aluno: Aluno | null;
}

const DetalhesAluno: React.FC<Props> = ({ aluno }) => {
  if (!aluno) {
    return (
      <>
        <h1 className="text-lg font-extrabold mb-[1%] ml-[10px]">
          Informações do Aluno
        </h1>
        <p className="text-sm font-normal ml-[10px]">
          Selecione um aluno para ver mais detalhes.
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="text-lg font-extrabold mb-[1%] ml-[10px]">
        Informações do Aluno
      </h1>
      <div className="text-sm font-normal ml-[10px]">
        <p>
          <strong>Nome:</strong> {aluno.nome}
        </p>
        <p>
          <strong>Matrícula:</strong> {aluno.matricula}
        </p>
        <p>
          <strong>Telefone:</strong> {aluno.telefone}
        </p>
        <p>
          <strong>Curso:</strong> {aluno.curso}
        </p>
        <p>
          <strong>Semestre:</strong> {aluno.semestre}
        </p>
        <p>
          <strong>Turma:</strong> {aluno.turma}
        </p>
      </div>
    </>
  );
};

export default DetalhesAluno; // Exporta o componente DetalhesAluno para ser usado em page.tsx/Dashboard
