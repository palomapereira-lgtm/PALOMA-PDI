# Atenção Farmacêutica — instruções para o Claude

Quem usa este projeto pode não ser desenvolvedor. Explique em linguagem simples, sem jargão, e rode os comandos você mesmo.

## De onde vêm as regras

Esta aplicação segue o **Golden Path da Farmarcas**. Por decisão da Paloma (02/12/2026), ela fica numa pasta própria (`atencao-farmaceutica/`) dentro do repositório `palomapereira-lgtm/PALOMA-PDI`, que é a cópia do Golden Path. As regras, guias e skills ficam na raiz desse repositório.

- Regras do projeto: `.specify/memory/constitution.md` (cópia da constituição do Golden Path). Spec Kit: as skills `/speckit-*` da raiz do repositório; spec, plano e tarefas desta aplicação ficam em `atencao-farmaceutica/specs/`.
- Guias e skills de tela, API, banco, Docker e documentação: leia na raiz do repositório (`AGENTS.md` é o mapa). **Nunca altere os arquivos do Golden Path** (tudo fora desta pasta) para atender este projeto.
- Fluxo obrigatório para funcionalidade nova: Spec Kit (`specify` → `plan` → `tasks` → `implement`), com aprovação da Paloma ao fim de cada etapa. Exceção: correção pequena (texto, cor, bug simples).

## Telas: guia de UX/UI

Ao criar ou alterar qualquer tela, siga **`docs/ux/GUIA-UX-UI.md`** (hierarquia, cores, estados, acessibilidade, textos) e feche o checklist dele, além das skills de tela do Golden Path.

## Origem do produto

O produto nasceu como protótipo no Lovable ("Radar Saúde"). A referência do que existia lá está em `referencia/` (código copiado sem segredos e o inventário `referencia/LOVABLE.md`). Ela serve de consulta: o código desta aplicação é reescrito na stack do Golden Path.

## Premissas que valem até decisão em contrário

- **Somente dados fictícios** (dados de saúde são sensíveis — LGPD). Faixa "Versão de teste — dados fictícios" em todas as telas.
- Uma loja; perfis `farmacêutico` e `paciente`.
- Sem interpretação clínica dos resultados. A partir da spec 002, o resultado mostra só a comparação com a faixa de referência (abaixo/dentro/acima), sempre com a frase da RDC 786.
- pt-BR: `dd/mm/aaaa`, `HH:mm`, `R$ 0,00`; fuso `America/Sao_Paulo`.

## Segredos

Nunca commitar `.env`, senhas, chaves ou códigos de convite reais.
