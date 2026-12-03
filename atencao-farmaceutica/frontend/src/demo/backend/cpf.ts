// Cópia fiel de backend/src/shared/cpf.ts (modo demonstração: o navegador não enxerga a pasta backend/).
// Ao mudar a regra lá, copie de novo para cá.
/** Só os dígitos de um texto (tira pontos, traços, espaços). */
export const somenteDigitos = (valor: string): string => valor.replace(/\D/g, '');

/** CPF com 11 dígitos e dígitos verificadores corretos. Aceita com ou sem máscara. */
export const cpfValido = (valor: string): boolean => {
  const cpf = somenteDigitos(valor);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const digito = (base: string, pesoInicial: number) => {
    const soma = [...base].reduce((total, d, i) => total + Number(d) * (pesoInicial - i), 0);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return (
    digito(cpf.slice(0, 9), 10) === Number(cpf[9]) &&
    digito(cpf.slice(0, 10), 11) === Number(cpf[10])
  );
};

/** CPF mascarado da Declaração: mostra só os dígitos 4 a 9 (`***.456.789-**`). */
export const mascararCpf = (cpf: string): string => {
  const d = somenteDigitos(cpf);
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
};
