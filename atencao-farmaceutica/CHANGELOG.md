# Changelog

Todas as mudanças relevantes deste produto ficam aqui, da mais recente para a mais antiga.
Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e versionamento [SemVer](https://semver.org/lang/pt-BR/).

## [Não lançado]

## [0.2.0] — 2026-12-03

### Adicionado
- Resultado de exame com a faixa de referência: selo "Abaixo", "Dentro" ou "Acima da referência" e barra com o ponto do valor, no Início, em Meus resultados e na Declaração (spec 002-experiencia-paciente).
- Novos exames para agendar: Glicemia capilar e Vitamina D, além do TSH (spec 002-experiencia-paciente).
- Guia de UX/UI do projeto, com checklist, usado em todas as telas (spec 002-experiencia-paciente).
- Link de demonstração navegável, sem instalar nada, com dados fictícios.

### Alterado
- Início do paciente: o agendamento virou o destaque da tela, com o próximo exame junto; o "Como funciona" ficou discreto, sem números grandes (spec 002-experiencia-paciente).
- Acabamento das telas Entrar, Criar conta, Agendar e Meus resultados (spec 002-experiencia-paciente).

## [0.1.0] — 2026-12-02

Primeira versão no padrão Golden Path, igual ao protótipo do Lovable (spec 001-paridade-lovable). Roda no ambiente local com dados fictícios.

### Adicionado
- Paciente entra com CPF e senha e cria a própria conta com o código de cadastro da farmácia (spec 001-paridade-lovable).
- Início do paciente e agendamento em 3 etapas, com horários de 08:00 a 17:30, até 14 dias à frente, sem domingos (spec 001-paridade-lovable).
- Meus resultados e Declaração de Serviço Farmacêutico para imprimir ou salvar em PDF (spec 001-paridade-lovable).
- Agenda do dia da farmácia, registro, edição e exclusão de resultado, falta e cancelamento (spec 001-paridade-lovable).
- Pacientes: busca, cadastro de balcão e ficha com gráfico de evolução (spec 001-paridade-lovable).
- Painel com exames, faturamento, ticket médio, pacientes, agendamentos e comparecimento (spec 001-paridade-lovable).
- Tela Divulgar com link, QR Code, cartaz A4 e texto para WhatsApp e Instagram (spec 001-paridade-lovable).
- Mensagens de "Tentar de novo" quando a conexão falha.

### Alterado
- Páginas de erro e de "página não encontrada" agora em português (no Lovable estavam em inglês).
- Erros dos formulários da farmácia aparecem embaixo de cada campo.

### Corrigido
- Excluir um resultado não deixa mais dois agendamentos ativos no mesmo horário.

### Segurança
- O código de cadastro da loja só aparece para o farmacêutico (no Lovable qualquer pessoa logada conseguia ler).
- Senhas e código de cadastro da demonstração são novos e ficam fora do repositório.
- Limite de tentativas de login.
