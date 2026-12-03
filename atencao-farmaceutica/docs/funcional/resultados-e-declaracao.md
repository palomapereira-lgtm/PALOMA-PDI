# Meus resultados e Declaração de Serviço Farmacêutico

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-03
> **Origem**: `specs/001-paridade-lovable/spec.md`, `specs/002-experiencia-paciente/spec.md`

## Para que serve
O paciente consulta o histórico dos seus exames e imprime a declaração exigida pela RDC 786.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Paciente | Ver os próprios resultados e declarações | Ver dados de outro paciente; ver o valor cobrado |
| Farmacêutico | Abrir a declaração de qualquer atendimento pela ficha | — |

## O que a pessoa vê
- **Meus resultados**: título, "Do mais recente para o mais antigo." e cartões com exame, data, valor grande com unidade, selo ("Abaixo", "Dentro" ou "Acima da referência"), barra com a faixa de referência e o ponto do valor, a nota da referência (ex.: "Adultos") e "Ver comprovante"; no fim, a frase da RDC e "Leve este resultado ao seu médico.".
- **Declaração**: folha A4 com a farmácia, "Declaração de Serviço Farmacêutico", dados do paciente (CPF mascarado), serviço ("Exame de análises clínicas — triagem"), resultado, referência e indicação, data e hora, observação, farmacêutico responsável, frase da RDC e rodapé de versão de teste. Botões "Imprimir / salvar PDF" e "Fechar".

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | O paciente só recebe os próprios resultados, mesmo chamando o sistema por fora da tela. |
| RN-2 | O CPF aparece mascarado na declaração (`***.456.789-**`). |
| RN-3 | A frase "ESTE PROCEDIMENTO NÃO TEM FINALIDADE DE DIAGNÓSTICO E NÃO SUBSTITUI A CONSULTA MÉDICA." aparece em Meus resultados, Início, Registrar resultado, ficha e declaração. |
| RN-4 | Farmacêutico responsável: "Farmacêutico Demo", registro "CRF-SP 00000 (fictício)". |
| RN-5 | Cada exame tem uma faixa de referência; o resultado mostra se está abaixo, dentro ou acima dela. Valor igual ao limite conta como "dentro". |
| RN-6 | Sem interpretação clínica: nada de "normal", "alterado", "bom" ou "ruim". Abaixo e acima usam a mesma cor (âmbar), nunca vermelho. |
| RN-7 | Referências desta versão de teste: TSH 0,40 a 4,50 mUI/L (adultos); Glicemia capilar 70 a 99 mg/dL (adultos, em jejum); Vitamina D 30,0 a 100,0 ng/mL (grupos de risco). |
| RN-8 | Exame sem referência cadastrada mostra o resultado sem selo nem barra. |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Sem resultados | "Seus resultados aparecem aqui depois do exame." |
| Declaração inexistente ou de outro paciente | "Comprovante não encontrado." |

## Pontos a confirmar
- [ ] Para o produto real: CRF e assinatura do farmacêutico de verdade (v2).
- [ ] Valores de referência validados com farmacêutico ou laboratório.
