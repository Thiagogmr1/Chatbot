// src/components/DetalhesDoAluno.tsx
import React from "react";
import type { Aluno } from "../types/legacy";
import { formatPhone } from "../utils/FormatarTelefone/formatarTelefone";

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
          <strong>Nome:</strong> {aluno.name}
        </p>
        <p>
          <strong>Matrícula:</strong> {aluno.ra[0].value || "N/A"}
        </p>
        <p>
          <strong>Curso:</strong> {aluno.ra[0].course || "N/A"}
        </p>
        <p>
          <strong>E-mail:</strong> {aluno.email || "N/A"}
        </p>
        <p>
          <strong>Telefone:</strong> {aluno.phone?.[0]?.value ? formatPhone(aluno.phone[0].value) : "N/A"}
        </p>
      </div>
    </>
  );
};

export default DetalhesAluno; // Exporta o componente DetalhesAluno para ser usado em page.tsx/Dashboard
