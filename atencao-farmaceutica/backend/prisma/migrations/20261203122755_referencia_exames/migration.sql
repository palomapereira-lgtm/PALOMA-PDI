-- AlterTable
ALTER TABLE "exames" ADD COLUMN     "referencia_max" DECIMAL(12,4),
ADD COLUMN     "referencia_min" DECIMAL(12,4),
ADD COLUMN     "referencia_nota" TEXT;

-- Editado à mão (spec 002): os dois limites juntos ou nenhum, e mínimo menor que máximo.
ALTER TABLE "exames" ADD CONSTRAINT "exames_referencia_chk" CHECK (
  ("referencia_min" IS NULL AND "referencia_max" IS NULL)
  OR ("referencia_min" IS NOT NULL AND "referencia_max" IS NOT NULL AND "referencia_min" < "referencia_max")
);
