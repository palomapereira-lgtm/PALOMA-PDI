# Validação de ponta a ponta — 001 paridade com o Lovable

Guia para provar que a v1 funciona igual ao Lovable. Contrato em [contracts/api.md](contracts/api.md); modelo em [data-model.md](data-model.md).

## Pré-requisitos

- Docker Desktop aberto (`docker info` responde).
- Na pasta `atencao-farmaceutica/`: `cp .env.example .env` e preencher `SEED_SENHA_FARMACEUTICO`, `SEED_SENHA_PACIENTES` e `SEED_CODIGO_CADASTRO` com valores **novos** (não os do Lovable).

## Subir e popular

```bash
docker compose up -d --build --wait
```

```bash
docker compose ps
```

Os três serviços (`postgres`, `api`, `web`) devem estar `healthy`. Depois:

```bash
docker compose exec api npm run seed
```

Tela: http://localhost:3100 · API: http://localhost:4100/health/ready

## Testes automáticos

```bash
docker compose exec api npm test
```

```bash
docker compose exec api npm run test:integration
```

```bash
docker compose exec web npm test
```

Esperado: tudo verde, incluindo os testes de isolamento entre pacientes e de corrida no mesmo horário.

## Roteiro manual (critérios do handoff, Passo 5)

| # | Passo | Esperado |
|---|---|---|
| 1 | Abrir `/` (destino do QR) | Tela "Entrar na sua conta" com faixa de teste |
| 2 | "Criar minha conta" com CPF novo válido e o código de cadastro | Entra direto no Início |
| 3 | Agendar TSH num horário livre | "Exame agendado!" e card em "Próximo agendamento" |
| 4 | Entrar como farmacêutico, Agenda do dia do agendamento | O agendamento aparece no horário certo |
| 5 | "Registrar resultado" | Volta à Agenda com "Realizado"; paciente vê em "Meus resultados" |
| 6 | Ficha da Maria (seed) | Gráfico de evolução com 5 pontos |
| 7 | Painel "30 dias" | Números batem com os registros do seed (conferir por consulta no banco) |
| 8 | Dois navegadores tentam o mesmo horário | Um agenda; o outro vê "Este horário acabou de ser reservado. Escolha outro." |
| 9 | Logado como paciente A, chamar `/api/v1/me/atendimentos/<id do B>/comprovante` | 404, nada do paciente B |
| 10 | Todas as telas em 360 px de largura | Sem rolagem para o lado; faixa de teste visível |
| 11 | "Ver comprovante" → Imprimir | Declaração A4 com CPF mascarado e frase da RDC |
| 12 | Divulgar → Baixar QR Code | QR leva para `/` |

## Parar sem perder dados

```bash
docker compose down
```
