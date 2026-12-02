-- Migration inicial do Radar Saúde (Atenção Farmacêutica).
-- PK: UUIDv7 gerada pela aplicação (specs/001-paridade-lovable/research.md R6).
-- Editada à mão (DATABASE.md): collation pt_br, índices únicos parciais e CHECKs.

CREATE COLLATION IF NOT EXISTS pt_br (provider = icu, locale = 'pt-BR', deterministic = true);

-- CreateEnum
CREATE TYPE "papel_usuario" AS ENUM ('farmaceutico', 'paciente');

-- CreateEnum
CREATE TYPE "status_agendamento" AS ENUM ('agendado', 'realizado', 'nao_compareceu', 'cancelado');

-- CreateTable
CREATE TABLE "bandeiras" (
    "id" UUID NOT NULL,
    "nome" TEXT NOT NULL COLLATE pt_br,
    "logo_arquivo" TEXT,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "bandeiras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lojas" (
    "id" UUID NOT NULL,
    "bandeira_id" UUID NOT NULL,
    "nome" TEXT NOT NULL COLLATE pt_br,
    "endereco" TEXT NOT NULL COLLATE pt_br,
    "cidade" TEXT NOT NULL COLLATE pt_br,
    "uf" CHAR(2) NOT NULL,
    "codigo_cadastro" TEXT,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "lojas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exames" (
    "id" UUID NOT NULL,
    "nome" TEXT NOT NULL COLLATE pt_br,
    "categoria" TEXT NOT NULL COLLATE pt_br,
    "descricao" TEXT,
    "unidade" TEXT NOT NULL,
    "casas_decimais" SMALLINT NOT NULL,
    "faixa_min" DECIMAL(12,4) NOT NULL,
    "faixa_max" DECIMAL(12,4) NOT NULL,
    "preco_padrao" DECIMAL(10,2) NOT NULL,
    "selo_preparo" TEXT,
    "orientacao" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "exames_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios" (
    "id" UUID NOT NULL,
    "papel" "papel_usuario" NOT NULL,
    "nome" TEXT NOT NULL COLLATE pt_br,
    "email" TEXT,
    "cpf" CHAR(11),
    "senha_hash" TEXT NOT NULL,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessoes" (
    "id" UUID NOT NULL,
    "usuario_id" UUID NOT NULL,
    "token_hash" TEXT NOT NULL,
    "expira_em" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sessoes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pacientes" (
    "id" UUID NOT NULL,
    "loja_id" UUID NOT NULL,
    "usuario_id" UUID,
    "nome" TEXT NOT NULL COLLATE pt_br,
    "cpf" CHAR(11) NOT NULL,
    "nascimento" DATE NOT NULL,
    "celular" TEXT,
    "cronico" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "pacientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "agendamentos" (
    "id" UUID NOT NULL,
    "loja_id" UUID NOT NULL,
    "paciente_id" UUID NOT NULL,
    "exame_id" UUID NOT NULL,
    "data" DATE NOT NULL,
    "hora" CHAR(5) NOT NULL,
    "status" "status_agendamento" NOT NULL DEFAULT 'agendado',
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "agendamentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "atendimentos" (
    "id" UUID NOT NULL,
    "loja_id" UUID NOT NULL,
    "paciente_id" UUID NOT NULL,
    "exame_id" UUID NOT NULL,
    "agendamento_id" UUID,
    "farmaceutico_id" UUID NOT NULL,
    "valor_resultado" DECIMAL(12,4) NOT NULL,
    "realizado_em" TIMESTAMPTZ(3) NOT NULL,
    "valor_cobrado" DECIMAL(10,2) NOT NULL,
    "observacao" TEXT,
    "deleted_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "atendimentos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "lojas_bandeira_id_idx" ON "lojas"("bandeira_id");

-- CreateIndex
CREATE UNIQUE INDEX "sessoes_token_hash_key" ON "sessoes"("token_hash");

-- CreateIndex
CREATE INDEX "sessoes_usuario_id_idx" ON "sessoes"("usuario_id");

-- CreateIndex
CREATE UNIQUE INDEX "pacientes_usuario_id_key" ON "pacientes"("usuario_id");

-- CreateIndex
CREATE INDEX "pacientes_loja_id_idx" ON "pacientes"("loja_id");

-- CreateIndex
CREATE INDEX "agendamentos_loja_id_data_idx" ON "agendamentos"("loja_id", "data");

-- CreateIndex
CREATE INDEX "agendamentos_paciente_id_idx" ON "agendamentos"("paciente_id");

-- CreateIndex
CREATE INDEX "atendimentos_paciente_id_idx" ON "atendimentos"("paciente_id");

-- CreateIndex
CREATE INDEX "atendimentos_loja_id_realizado_em_idx" ON "atendimentos"("loja_id", "realizado_em");

-- AddForeignKey
ALTER TABLE "lojas" ADD CONSTRAINT "lojas_bandeira_id_fkey" FOREIGN KEY ("bandeira_id") REFERENCES "bandeiras"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessoes" ADD CONSTRAINT "sessoes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_loja_id_fkey" FOREIGN KEY ("loja_id") REFERENCES "lojas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_loja_id_fkey" FOREIGN KEY ("loja_id") REFERENCES "lojas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_paciente_id_fkey" FOREIGN KEY ("paciente_id") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_exame_id_fkey" FOREIGN KEY ("exame_id") REFERENCES "exames"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_loja_id_fkey" FOREIGN KEY ("loja_id") REFERENCES "lojas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_paciente_id_fkey" FOREIGN KEY ("paciente_id") REFERENCES "pacientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_exame_id_fkey" FOREIGN KEY ("exame_id") REFERENCES "exames"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_agendamento_id_fkey" FOREIGN KEY ("agendamento_id") REFERENCES "agendamentos"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_farmaceutico_id_fkey" FOREIGN KEY ("farmaceutico_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ===== Regras de negócio no banco (editado à mão) =====

-- Únicos só entre registros ativos (exclusão lógica).
CREATE UNIQUE INDEX "usuarios_email_ativo_uidx" ON "usuarios" (lower("email")) WHERE "deleted_at" IS NULL AND "email" IS NOT NULL;
CREATE UNIQUE INDEX "usuarios_cpf_ativo_uidx" ON "usuarios" ("cpf") WHERE "deleted_at" IS NULL AND "cpf" IS NOT NULL;
CREATE UNIQUE INDEX "pacientes_cpf_ativo_uidx" ON "pacientes" ("cpf") WHERE "deleted_at" IS NULL;
CREATE UNIQUE INDEX "atendimentos_agendamento_ativo_uidx" ON "atendimentos" ("agendamento_id") WHERE "deleted_at" IS NULL AND "agendamento_id" IS NOT NULL;

-- Um horário, um agendamento (research.md R7): agendado e realizado ocupam o horário.
CREATE UNIQUE INDEX "agendamentos_horario_ocupado_uidx" ON "agendamentos" ("loja_id", "data", "hora")
  WHERE "status" IN ('agendado', 'realizado') AND "deleted_at" IS NULL;

ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_identificador_chk" CHECK (
  ("papel" = 'farmaceutico' AND "email" IS NOT NULL) OR ("papel" = 'paciente' AND "cpf" IS NOT NULL)
);
ALTER TABLE "usuarios" ADD CONSTRAINT "usuarios_cpf_chk" CHECK ("cpf" IS NULL OR "cpf" ~ '^[0-9]{11}$');
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_cpf_chk" CHECK ("cpf" ~ '^[0-9]{11}$');
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_celular_chk" CHECK ("celular" IS NULL OR "celular" ~ '^[0-9]{10,11}$');
ALTER TABLE "pacientes" ADD CONSTRAINT "pacientes_nome_chk" CHECK (char_length("nome") BETWEEN 3 AND 120);
ALTER TABLE "lojas" ADD CONSTRAINT "lojas_uf_chk" CHECK ("uf" ~ '^[A-Z]{2}$');
ALTER TABLE "exames" ADD CONSTRAINT "exames_casas_chk" CHECK ("casas_decimais" BETWEEN 0 AND 4);
ALTER TABLE "exames" ADD CONSTRAINT "exames_faixa_chk" CHECK ("faixa_min" < "faixa_max");
ALTER TABLE "exames" ADD CONSTRAINT "exames_preco_chk" CHECK ("preco_padrao" >= 0);
ALTER TABLE "agendamentos" ADD CONSTRAINT "agendamentos_hora_chk" CHECK ("hora" ~ '^(0[89]|1[0-7]):(00|30)$');
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_valor_cobrado_chk" CHECK ("valor_cobrado" >= 0);
ALTER TABLE "atendimentos" ADD CONSTRAINT "atendimentos_observacao_chk" CHECK ("observacao" IS NULL OR char_length("observacao") <= 500);
