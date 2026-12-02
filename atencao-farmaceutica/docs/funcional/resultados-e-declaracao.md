# Meus resultados e Declaração de Serviço Farmacêutico

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
O paciente consulta o histórico dos seus exames e imprime a declaração exigida pela RDC 786.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Paciente | Ver os próprios resultados e declarações | Ver dados de outro paciente; ver o valor cobrado |
| Farmacêutico | Abrir a declaração de qualquer atendimento pela ficha | — |

## O que a pessoa vê
- **Meus resultados**: título, frase da RDC e a lista do mais recente para o mais antigo (exame, data, valor com unidade) com "Ver comprovante".
- **Declaração**: folha A4 com a farmácia, "Declaração de Serviço Farmacêutico", dados do paciente (CPF mascarado), serviço ("Exame de análises clínicas — triagem"), resultado, data e hora, observação, farmacêutico responsável, frase da RDC e rodapé de versão de teste. Botões "Imprimir / salvar PDF" e "Fechar".

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | O paciente só recebe os próprios resultados, mesmo chamando o sistema por fora da tela. |
| RN-2 | O CPF aparece mascarado na declaração (`***.456.789-**`). |
| RN-3 | A frase "ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA." aparece em Meus resultados, Início, Registrar resultado, ficha e declaração. |
| RN-4 | Farmacêutico responsável: "Farmacêutico Demo", registro "CRF-SP 00000 (fictício)". |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Sem resultados | "Seus resultados aparecem aqui depois do exame." |
| Declaração inexistente ou de outro paciente | "Comprovante não encontrado." |

## Pontos a confirmar
- [ ] Para o produto real: CRF e assinatura do farmacêutico de verdade (v2).
