# Divulgar

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
Ajudar a loja a divulgar o serviço: link, QR Code, cartaz para imprimir e texto pronto para redes.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Farmacêutico | Copiar link e texto, baixar o QR Code, imprimir o cartaz | — |

## O que a pessoa vê
"Link do app" com "Copiar link"; "Texto para WhatsApp e Instagram" com "Copiar texto"; "Imprimir cartaz" e "Baixar QR Code"; a prévia do cartaz A4 (logo, unidade, "Agende seus exames pelo celular", "Aponte a câmera para o código", QR Code, exames ativos com preço, link, código de cadastro e "por Radar Saúde").

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | O QR Code leva para a tela Entrar do app. |
| RN-2 | O texto e o cartaz trazem o código de cadastro da loja. |
| RN-3 | O QR Code baixado se chama "qrcode-radar-saude.png". |
| RN-4 | Na impressão sai só o cartaz. |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| Copiou | "Link copiado." / "Texto copiado." |
| Não conseguiu copiar | "Não foi possível copiar." |

## Pontos a confirmar
- [ ] Logo da bandeira em alta resolução para o cartaz (SVG ou PNG ≥ 600 px).
