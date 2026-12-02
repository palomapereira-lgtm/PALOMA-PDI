# Conta e acesso

> **Status**: No ar (ambiente local, dados fictícios)
> **Última revisão**: 2026-12-02
> **Origem**: `specs/001-paridade-lovable/spec.md`

## Para que serve
Deixar o paciente entrar com CPF e senha (destino do QR Code da loja), criar a própria conta no primeiro acesso, e o farmacêutico entrar com e-mail e senha.

## Quem acessa
| Perfil | Pode | Não pode |
|---|---|---|
| Visitante | Entrar, criar conta de paciente | Ver qualquer dado sem entrar |
| Paciente | Usar só a área do paciente | Entrar na área da farmácia |
| Farmacêutico | Usar só a área da farmácia | Entrar na área do paciente; criar outro farmacêutico pela tela |

## O que a pessoa vê
- **Entrar** (paciente): ícone e nome "Radar Saúde", selo com a bandeira e a unidade, campos CPF (com máscara) e Senha, botão "Entrar", "Primeiro acesso? Criar minha conta", "Esqueceu a senha? Procure a farmácia." e o link "Sou farmacêutico · Entrar".
- **Criar minha conta**: Nome completo, CPF, Data de nascimento, Celular, Senha (mín. 6 caracteres), Código de cadastro da farmácia e o botão "Criar conta".
- **Entrar como farmacêutico**: E-mail, Senha, "Entrar" e "Sou paciente · Entrar".
- Faixa "Versão de teste — dados fictícios" no topo de todas as telas. Botão "Sair" nas áreas logadas.

## Fluxos principais
### Criar conta
1. O paciente preenche os dados e o código que a farmácia passou.
2. O sistema confere os campos, o código e o CPF.
3. A conta é criada e o paciente já entra no Início.

**Resultado esperado**: o paciente vê "Olá, <nome>" no Início.

## Regras de negócio
| # | Regra |
|---|---|
| RN-1 | Nome com pelo menos 3 letras; CPF com dígitos verificadores válidos; celular com 11 dígitos; senha de 6 a 72 caracteres. |
| RN-2 | O código de cadastro precisa ser o da loja; maiúsculas, minúsculas e espaços não importam. |
| RN-3 | CPF já cadastrado no balcão (sem conta): a conta só é ligada se a data de nascimento for a mesma do cadastro. |
| RN-4 | CPF que já tem conta não cria outra. |
| RN-5 | Se algo falhar no meio da criação, nada fica criado pela metade. |
| RN-6 | A sessão do paciente dura 7 dias; a do farmacêutico, 12 horas. "Sair" encerra na hora. |
| RN-7 | Depois de 10 tentativas erradas em 15 minutos, o login fica bloqueado por um tempo. |
| RN-8 | O código de cadastro só aparece para o farmacêutico (tela Divulgar). |
| RN-9 | Não há recuperação de senha nesta versão. |

## Estados e mensagens
| Situação | O que a pessoa vê |
|---|---|
| CPF ou senha errados | "CPF ou senha inválidos" |
| E-mail ou senha errados (farmácia) | "E-mail ou senha inválidos" |
| Nome curto / CPF / celular / senha / código vazio | "Informe seu nome completo." / "CPF inválido." / "Celular inválido." / "A senha precisa ter pelo menos 6 caracteres." / "Informe o código de cadastro da farmácia." |
| Código errado | "Código de cadastro inválido. Peça o código na farmácia." |
| Data de nascimento diferente do balcão | "A data de nascimento não confere com o cadastro da farmácia." |
| CPF já com conta | "Este CPF já tem conta. Entre com sua senha." |
| Muitas tentativas | "Muitas tentativas. Aguarde alguns minutos e tente de novo." |
| Página que não existe | "Página não encontrada" |

## O que este módulo não faz
- Recuperar senha, trocar senha, cadastrar farmacêutico pela tela, login corporativo da Farmarcas.

## Pontos a confirmar
- [ ] Login corporativo (provedor da Farmarcas) para o farmacêutico — depende do time de tecnologia.
