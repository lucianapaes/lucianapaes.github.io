// Gera uma pasta por página (/account/, /about/...) com uma cópia do index.html,
// pra que os endereços sem # abram direto no GitHub Pages.
// Rode sempre que mudar o index.html:  node scripts/gerar-paginas.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://lucianapaes.github.io";
const html = readFileSync(join(root, "index.html"), "utf8");

// lê o array CASES direto do index.html
const start = html.indexOf("const CASES=[");
const end = html.indexOf("\n];", start);
if (start < 0 || end < 0) throw new Error("CASES não encontrado no index.html");
const CASES = vm.runInNewContext(html.slice(start + "const CASES=".length, end + 3).replace(/;$/, ""));

const esc = t => String(t).replace(/<[^>]+>/g, "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const pages = [
  { id: "work", title: "Work | Lu Paes" },
  { id: "about", title: "About | Lu Paes" },
  { id: "contact", title: "Contact | Lu Paes" },
  ...CASES.map(c => ({ id: c.id, title: `${c.title} | Lu Paes`, desc: c.card })),
];

function page(p) {
  let h = html;
  const set = (re, val) => { if (!re.test(h)) throw new Error(`não achei ${re} no index.html`); h = h.replace(re, val); };
  const url = `${SITE}/${p.id}/`;
  set(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`);
  set(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(p.title)}"`);
  set(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`);
  if (p.desc) {
    set(/(<meta name="description" content=")[^"]*"/, `$1${esc(p.desc)}"`);
    set(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(p.desc)}"`);
  }
  return h.replace("<meta property=\"og:type\"", `<link rel="canonical" href="${url}">\n<meta property="og:type"`);
}

// apaga as pastas geradas antes (marcadas com .gerada) e recria
for (const d of readdirSync(root, { withFileTypes: true }))
  if (d.isDirectory() && existsSync(join(root, d.name, ".gerada"))) rmSync(join(root, d.name), { recursive: true });

for (const p of pages) {
  const dir = join(root, p.id);
  if (existsSync(dir)) throw new Error(`a pasta ${p.id}/ já existe e não foi gerada por este script`);
  mkdirSync(dir);
  writeFileSync(join(dir, "index.html"), page(p));
  writeFileSync(join(dir, ".gerada"), "Pasta gerada por scripts/gerar-paginas.mjs. Não edite: mude o index.html da raiz e rode o script.\n");
}
// endereço que não existe cai na home
writeFileSync(join(root, "404.html"), html);
console.log(`${pages.length} páginas geradas: ${pages.map(p => p.id).join(", ")} + 404.html`);
