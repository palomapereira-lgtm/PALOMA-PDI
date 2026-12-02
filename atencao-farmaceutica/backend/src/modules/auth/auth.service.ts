import { prisma } from '../../shared/database/prisma.js';
import { AppError } from '../../shared/errors/app-error.js';
import { criarLimiteTentativas } from '../../shared/auth/limite-tentativas.js';
import { conferirSenha } from '../../shared/auth/senha.js';
import { criarSessao, type Papel } from '../../shared/auth/sessao.js';

const limite = criarLimiteTentativas();

const MENSAGEM: Record<Papel, string> = {
  paciente: 'CPF ou senha inválidos',
  farmaceutico: 'E-mail ou senha inválidos',
};

// Hash de uma senha qualquer: compara mesmo quando o usuário não existe (tempo parecido).
const HASH_FICTICIO =
  'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

const entrar = async (papel: Papel, identificador: string, senha: string, ip: string) => {
  const chave = `${papel}:${identificador}:${ip}`;
  if (limite.bloqueado(chave)) {
    throw new AppError(
      'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
      429,
      'MUITAS_TENTATIVAS',
    );
  }

  const usuario = await prisma.usuario.findFirst({
    where:
      papel === 'paciente'
        ? { papel, cpf: identificador, deletedAt: null }
        : { papel, email: { equals: identificador, mode: 'insensitive' }, deletedAt: null },
  });

  const senhaCerta = await conferirSenha(senha, usuario?.senhaHash ?? HASH_FICTICIO);
  if (!usuario || !senhaCerta) {
    limite.registrarFalha(chave);
    throw new AppError(MENSAGEM[papel], 401, 'CREDENCIAIS_INVALIDAS');
  }

  limite.limpar(chave);
  return criarSessao(usuario.id, papel);
};

export const authService = {
  entrarPaciente: (cpf: string, senha: string, ip: string) => entrar('paciente', cpf, senha, ip),
  entrarFarmaceutico: (email: string, senha: string, ip: string) =>
    entrar('farmaceutico', email, senha, ip),
};
