/** Texto pronto para WhatsApp e Instagram (o código só entra se a loja tiver um). */
export function textoDivulgacao(nomeBandeira: string, link: string, codigo: string | null): string {
  const parteCodigo = codigo ? ` Código de cadastro: ${codigo}` : "";
  return `Agora você pode agendar seus exames aqui na ${nomeBandeira} pelo celular: ${link}${parteCodigo}`;
}
