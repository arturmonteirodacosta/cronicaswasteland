import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");

function normalizeBase(value) {
  if (!value) return "";
  let base = `/${String(value).trim().replace(/^\/+|\/+$/g, "")}`;
  if (base === "/") base = "";
  return base;
}

const base = normalizeBase(process.env.BASE_PATH || "");

async function walk(directory, root = directory) {
  let entries;
  try {
    entries = await fs.readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walk(fullPath, root)));
    } else if (entry.isFile()) {
      files.push(`/${path.relative(root, fullPath).split(path.sep).join("/")}`);
    }
  }
  return files;
}

function decodeEntities(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function localFileFor(urlPath) {
  let clean = urlPath.split("?")[0].split("#")[0];
  if (!clean.startsWith("/")) return null;
  if (base) {
    if (clean === base) clean = "/";
    else if (clean.startsWith(`${base}/`)) clean = clean.slice(base.length);
    else return null;
  }
  if (!clean || clean === "/") return "index.html";
  if (clean.endsWith("/")) return `${clean.slice(1)}index.html`;
  return clean.slice(1);
}

function targetExists(files, relative) {
  if (files.has(relative)) return true;
  const direct = `/${relative}`;
  // Rotas limpas apontando para uma pasta.
  if (!relative.includes(".")) {
    return files.has(`/${relative}/index.html`) || files.has("/index.html");
  }
  return files.has(direct);
}

async function main() {
  let files;
  try {
    files = new Set(await walk(DIST));
  } catch {
    console.error("dist/ não existe. Rode `pnpm build` antes de `pnpm check`.");
    process.exitCode = 1;
    return;
  }

  if (!files.has("/index.html")) {
    console.error("dist/index.html não foi gerado.");
    process.exitCode = 1;
    return;
  }

  const htmlFiles = [...files].filter((file) => file.endsWith(".html"));
  const contents = new Map();
  const ids = new Map();

  for (const file of htmlFiles) {
    const html = await fs.readFile(path.join(DIST, file.slice(1)), "utf8");
    contents.set(file, html);
    const idSet = new Set();
    for (const match of html.matchAll(/\bid="([^"]+)"/g)) {
      idSet.add(decodeEntities(match[1]));
    }
    ids.set(file, idSet);
  }

  const problems = [];
  let checked = 0;

  for (const file of htmlFiles) {
    const html = contents.get(file);
    const referenceRegex = /\b(href|src|poster|action)\s*=\s*"([^"]*)"/g;

    for (const match of html.matchAll(referenceRegex)) {
      const [full, attribute, rawValue] = match;
      let value = decodeEntities(rawValue).trim();
      if (!value) continue;
      if (/^(https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(value)) continue;
      checked += 1;

      if (value.startsWith("#")) {
        const fragment = value.slice(1);
        if (fragment && !ids.get(file)?.has(fragment)) {
          problems.push(`${file}: âncora local quebrada "${value}"`);
        }
        continue;
      }

      const [pathPart, fragment] = value.split("#");
      let relative = null;

      if (pathPart.startsWith("/")) {
        if (base && pathPart !== base && !pathPart.startsWith(`${base}/`)) {
          problems.push(`${file}: link não usa o base "${base}" — ${full}`);
          continue;
        }
        relative = localFileFor(pathPart);
        if (relative === null) {
          problems.push(`${file}: link fora do base "${base}" — ${full}`);
          continue;
        }
      } else {
        const directory = path.posix.dirname(file);
        const resolved = path.posix.normalize(path.posix.join(directory, pathPart));
        relative = resolved.slice(1);
      }

      if (!targetExists(files, relative)) {
        problems.push(`${file}: referência não encontrada "${value}" (${attribute})`);
        continue;
      }

      if (fragment) {
        const targetHtml = `/${relative}`.replace(/\/+$/, "/index.html");
        const fragmentSet =
          ids.get(relative.endsWith("/") ? `${relative}index.html` : relative) ||
          ids.get(targetHtml) ||
          ids.get(`/${relative}`);
        if (!fragmentSet) {
          const normalized = relative.endsWith("/") ? `${relative}index.html` : relative;
          const set = ids.get(`/${normalized}`) || ids.get(`/${relative}`) || ids.get(`/${relative}/index.html`);
          if (set && !set.has(fragment)) {
            problems.push(`${file}: âncora não encontrada em ${value}`);
          }
        } else if (!fragmentSet.has(fragment)) {
          problems.push(`${file}: âncora não encontrada em ${value}`);
        }
      }
    }

    // background-image:url(...) em estilos inline (hero, capa, etc.)
    for (const match of html.matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      let value = match[1].trim();
      if (!value || /^(https?:|data:)/i.test(value)) continue;
      checked += 1;
      if (value.startsWith("/")) {
        if (base && !value.startsWith(`${base}/`)) {
          problems.push(`${file}: imagem de fundo não usa o base "${base}" — ${value}`);
          continue;
        }
        const relative = localFileFor(value);
        if (!targetExists(files, relative || "")) {
          problems.push(`${file}: imagem de fundo não encontrada "${value}"`);
        }
      }
    }
  }

  // URLs do índice de busca.
  const searchFile = path.join(DIST, "search-index.json");
  try {
    const searchIndex = JSON.parse(await fs.readFile(searchFile, "utf8"));
    for (const item of searchIndex) {
      checked += 1;
      const relative = localFileFor(item.url.split("#")[0]);
      if (!relative || !targetExists(files, relative)) {
        problems.push(`search-index.json: URL não encontrada "${item.url}"`);
      }
    }
  } catch (error) {
    problems.push(`search-index.json não pôde ser lido: ${error.message}`);
  }

  if (problems.length) {
    console.error(`\n${problems.length} problema(s) encontrado(s):`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
    return;
  }

  console.log(`Verificação concluída: ${checked} referências internas em ${htmlFiles.length} páginas, nenhuma quebrada.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
