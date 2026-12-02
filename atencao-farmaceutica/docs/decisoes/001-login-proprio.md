# 001 — Login feito pelo próprio app

> **Data**: 2026-12-02 · **Status**: Em vigor · **Origem**: `specs/001-paridade-lovable/research.md` (R4, R5)

## Contexto
No Lovable, login e a regra de "quem vê o quê" eram feitos pelo Supabase. O Golden Path não tem Supabase nem um padrão de login (é uma lacuna conhecida), e a Farmarcas ainda não definiu o provedor de identidade.

## Decisão
O app guarda a senha embaralhada (nunca a senha em si), abre uma sessão que expira (7 dias para paciente, 12 horas para farmacêutico) e confere, a cada pedido, se a pessoa pode ver aquele dado. Testes automáticos tentam ler dados de outro paciente e precisam falhar.

## Alternativas descartadas
- Manter o Supabase: foge da stack padrão da empresa.
- Já usar um provedor corporativo: depende de decisão do time de tecnologia.

## Consequências
- Quando a Farmarcas definir o login corporativo, só essa parte do app muda; as telas continuam iguais.
- Não há recuperação de senha nesta versão ("Procure a farmácia").
