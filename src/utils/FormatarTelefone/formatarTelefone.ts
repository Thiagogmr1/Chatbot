export function formatPhone(raw: string): string {
  if (!raw) return "N/A";

  // Remove tudo que não seja número
  const digits = raw.replace(/\D/g, "");

  // Formata telefone de 10 ou 11 dígitos
  if (digits.length === 10) {
    // Ex: (12) 3456-7890
    return digits.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  } else if (digits.length === 11) {
    // Ex: (12) 93456-7890
    return digits.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  }

  // Caso o número tenha outro tamanho
  return raw;
}