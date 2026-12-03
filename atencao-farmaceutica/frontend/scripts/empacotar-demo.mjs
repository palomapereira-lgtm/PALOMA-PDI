/**
 * Junta o build da demonstração (dist-demo/, feito por vite.demo.config.ts) num HTML só:
 * - dist-demo/radar-saude-demo.html: página completa, abre direto do arquivo (file://);
 * - dist-demo/radar-saude-demo.fragment.html: só título, <style>, #root e <script>, para
 *   quem publica embrulhar no próprio esqueleto <html><head><body>.
 * O ícone do Radar (/marca/radar-saude-icone.svg) vira data: URI. Nenhum outro endereço.
 */
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const saida = join(raiz, "dist-demo");
const TITULO = "Radar Saúde (demonstração)";
const ICONE = "/marca/radar-saude-icone.svg";

const falhar = (mensagem) => {
  console.error(`empacotar-demo: ${mensagem}`);
  process.exit(1);
};

const htmlVite = readFileSync(join(saida, "demo.html"), "utf8");
const scripts = [...htmlVite.matchAll(/<script[^>]*\ssrc="([^"]+)"[^>]*><\/script>/g)].map((m) => m[1]);
const estilos = [...htmlVite.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
if (scripts.length !== 1) falhar(`esperava 1 script no demo.html, achei ${scripts.length}.`);
if (estilos.length > 1) falhar(`esperava no máximo 1 CSS no demo.html, achei ${estilos.length}.`);

const arquivosJs = readdirSync(join(saida, "assets")).filter((nome) => nome.endsWith(".js"));
if (arquivosJs.length !== 1) falhar(`esperava 1 arquivo JS, achei ${arquivosJs.length}: ${arquivosJs.join(", ")}`);

const ler = (relativo) => readFileSync(join(saida, relativo.replace(/^\.?\//, "")), "utf8");

const svg = readFileSync(join(raiz, "public", ICONE), "utf8");
const iconeDataUri = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

let js = ler(scripts[0]).replaceAll(ICONE, iconeDataUri);
let css = estilos[0] ? ler(estilos[0]).replaceAll(ICONE, iconeDataUri) : "";

// Dentro de <script>/<style>, "</script" e "<!--" confundiriam o leitor de HTML.
js = js.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
if (/<\/style/i.test(css)) falhar("o CSS contém </style.");

// Nada de endereço relativo sobrando (o arquivo precisa funcionar sozinho).
for (const [nome, conteudo] of [["JS", js], ["CSS", css]]) {
  const sobra = conteudo.match(/url\((?!["']?(?:data:|#))[^)]*\)|["']\.\/assets\/[^"']*["']|["']\/marca\/[^"']*["']/);
  if (sobra) falhar(`${nome} ainda aponta para um arquivo externo: ${sobra[0].slice(0, 120)}`);
}

const corpo = [
  `<title>${TITULO}</title>`,
  `<style>${css}</style>`,
  `<div id="root"></div>`,
  `<script type="module">${js}</script>`,
].join("\n");

const pagina = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="description" content="Demonstração do Radar Saúde com dados fictícios. Tudo roda neste navegador." />
<link rel="icon" type="image/svg+xml" href="${iconeDataUri}" />
<title>${TITULO}</title>
<style>${css}</style>
</head>
<body>
<div id="root"></div>
<script type="module">${js}</script>
</body>
</html>
`;

writeFileSync(join(saida, "radar-saude-demo.html"), pagina);
writeFileSync(join(saida, "radar-saude-demo.fragment.html"), `${corpo}\n`);

// Só os dois arquivos finais ficam em dist-demo/.
rmSync(join(saida, "assets"), { recursive: true, force: true });
rmSync(join(saida, "demo.html"), { force: true });

const kb = (texto) => `${(Buffer.byteLength(texto) / 1024).toFixed(0)} KB`;
console.log(`dist-demo/radar-saude-demo.html (${kb(pagina)})`);
console.log(`dist-demo/radar-saude-demo.fragment.html (${kb(corpo)})`);
