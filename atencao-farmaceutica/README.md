# Atenção Farmacêutica

App da Farmarcas para o ciclo do exame na farmácia: o **paciente** agenda e vê seus resultados, o **farmacêutico** atende e registra, e o **dono** acompanha o painel e divulga o serviço. Nas telas, o app se chama **Radar Saúde**.

> Versão de teste — somente dados fictícios.

Este projeto segue o **Golden Path** da Farmarcas (as regras ficam na raiz deste repositório; o app fica só nesta pasta) e nasce do protótipo feito no Lovable.

## Como rodar no seu computador

Você só precisa do [Docker Desktop](https://www.docker.com/products/docker-desktop/) aberto. No Claude Code, dentro desta pasta, peça "sobe o projeto". Ou, no terminal:

1. Criar o arquivo de configuração (só na primeira vez) e preencher as três linhas `SEED_...` com valores novos (senhas de demonstração e código de cadastro):

```bash
cp .env.example .env
```

2. Subir tudo:

```bash
docker compose up -d --build --wait
```

3. Criar os dados de demonstração (pode rodar de novo quando quiser recomeçar do zero; apaga só os dados fictícios do app):

```bash
docker compose exec api npm run seed
```

4. Abrir **http://localhost:3100**

| Quem | Como entra |
|---|---|
| Paciente de demonstração | CPF `123.456.789-09` (Maria) e a senha `SEED_SENHA_PACIENTES` do seu `.env` |
| Farmacêutico | `farmaceutico@demo.com` e a senha `SEED_SENHA_FARMACEUTICO` do seu `.env` |
| Paciente novo | "Criar minha conta" com um CPF válido e o código `SEED_CODIGO_CADASTRO` do seu `.env` |

Para parar sem perder os dados:

```bash
docker compose down
```

## Testes

```bash
docker compose exec api npm test
```

```bash
docker compose exec api npm run test:integration
```

```bash
docker compose exec web npm test
```

## Onde está cada coisa

| Quero ver… | Arquivo |
|---|---|
| Por que o produto existe e o que entra/fica de fora | [docs/PRD.md](docs/PRD.md) |
| O que o produto faz hoje, tela a tela | [docs/funcional/](docs/funcional/README.md) |
| O que mudou e quando | [CHANGELOG.md](CHANGELOG.md) |
| Especificações, planos e tarefas | [specs/](specs/) |
| Como era o protótipo no Lovable | [referencia/LOVABLE.md](referencia/LOVABLE.md) e [referencia/HANDOFF-GOLDEN-PATH.md](referencia/HANDOFF-GOLDEN-PATH.md) |
| Serviço central (API) | `backend/` |
| Telas | `frontend/` |

## Pendências conhecidas

- Logo da bandeira: o arquivo PNG não veio do Lovable. Enquanto isso, as telas mostram o nome "Farmácia Super Popular". Basta colocar a imagem em `frontend/public/marca/super-popular.png`.
