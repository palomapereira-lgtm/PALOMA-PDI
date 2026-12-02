import { gerarHashSenha } from '../../shared/auth/senha.js';
import { prisma } from '../../shared/database/prisma.js';
import { lojaAtual } from '../../shared/loja-atual.js';
import { daColunaData, paraColunaData } from '../../shared/tempo.js';
import type { ContasRepository } from './contas.service.js';

export const contasRepository: ContasRepository = {
  async lojaParaCadastro() {
    const loja = await lojaAtual();
    return { id: loja.id, codigoCadastro: loja.codigoCadastro };
  },

  async pacientePorCpf(cpf) {
    const p = await prisma.paciente.findFirst({ where: { cpf, deletedAt: null } });
    if (!p) return null;
    return {
      id: p.id,
      nascimento: daColunaData(p.nascimento),
      celular: p.celular,
      temConta: p.usuarioId !== null,
    };
  },

  async usuarioComCpf(cpf) {
    return (await prisma.usuario.count({ where: { cpf, deletedAt: null } })) > 0;
  },

  async criarConta(dados) {
    const senhaHash = await gerarHashSenha(dados.senha);
    return prisma.$transaction(async (tx) => {
      const usuario = await tx.usuario.create({
        data: { papel: 'paciente', nome: dados.nome, cpf: dados.cpf, senhaHash },
      });

      if (dados.pacienteExistente) {
        // Cadastrado no balcão: liga a conta; celular só se estava vazio (igual ao Lovable).
        await tx.paciente.update({
          where: { id: dados.pacienteExistente.id },
          data: {
            usuarioId: usuario.id,
            celular: dados.pacienteExistente.celular ?? dados.celular,
          },
        });
      } else {
        await tx.paciente.create({
          data: {
            lojaId: dados.lojaId,
            usuarioId: usuario.id,
            nome: dados.nome,
            cpf: dados.cpf,
            nascimento: paraColunaData(dados.nascimento),
            celular: dados.celular,
          },
        });
      }
      return { usuarioId: usuario.id };
    });
  },
};
