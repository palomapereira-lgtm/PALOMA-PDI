import logoSuperPopular from "@/assets/bandeiras/super-popular.png";

// Dados da loja/bandeira. Na etapa do banco, virão das tabelas bandeira/loja.
export const loja = {
  bandeira: { nome: "Farmácia Super Popular", logo: logoSuperPopular },
  unidade: "Unidade Demonstração",
  endereco: "Rua Exemplo, 100 · Cidade Exemplo/SP",
};

export const APP_TITLE = `Radar Saúde · ${loja.bandeira.nome}`;

// Farmacêutico responsável exibido na Declaração de Serviço Farmacêutico (fictício).
export const responsavelTecnico = { nome: "Farmacêutico Demo", crf: "CRF-SP 00000 (fictício)" };
