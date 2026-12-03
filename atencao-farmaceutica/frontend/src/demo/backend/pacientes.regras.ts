// Cópia fiel de backend/src/modules/pacientes/pacientes.regras.ts (modo demonstração: o navegador não enxerga a pasta backend/).
// Ao mudar a regra lá, copie de novo para cá.
/** Busca da lista de pacientes (§3.4): nome sem acento/maiúscula; CPF pelos dígitos. */
export const normalizarTexto = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();

export const combinaComBusca = (paciente: { nome: string; cpf: string }, busca: string) => {
  const termo = normalizarTexto(busca);
  if (!termo) return true;
  const digitos = busca.replace(/\D/g, '');
  return (
    normalizarTexto(paciente.nome).includes(termo) ||
    (digitos.length > 0 && paciente.cpf.includes(digitos))
  );
};

export const MENSAGENS_BALCAO = {
  nome: 'Informe o nome completo.',
  cpf: 'CPF inválido.',
  nascimento: 'Informe a data de nascimento.',
  celular: 'Celular incompleto.',
  duplicado: 'Já existe um paciente com este CPF.',
} as const;
