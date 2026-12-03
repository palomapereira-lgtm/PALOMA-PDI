# Contrato da API — acréscimos da spec 002

Tudo o que está em `specs/001-paridade-lovable/contracts/api.md` continua valendo. Só há campos novos; nenhum é removido.

## Exame

Em `GET /me/exames`, `GET /farmacia/exames` e onde mais um exame completo é devolvido:

```json
{
  "referencia": { "min": "0.40", "max": "4.50", "nota": "Adultos" }
}
```

`referencia` é `null` quando o exame não tem referência. `min`/`max` vêm com as casas decimais do exame.

## Resultado

Em `GET /me/atendimentos`, `GET /me/atendimentos/:id/comprovante` (dentro de `servico`), `GET /farmacia/pacientes/:id` (cada item de `atendimentos`) e `GET|POST|PATCH /farmacia/atendimentos`:

```json
{
  "referencia": { "min": "0.40", "max": "4.50", "nota": "Adultos" },
  "indicacao": "dentro"
}
```

`indicacao`: `"abaixo"` | `"dentro"` | `"acima"` | `null` (exame sem referência). Valor igual a um limite conta como `"dentro"`. A referência usada é a vigente no exame.
