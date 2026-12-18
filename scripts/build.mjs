import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectGallery } from "../src/gallery.mjs";
import { site, worldTypes } from "../src/config.mjs";
import { buildSearchIndex, loadSiteContent } from "../src/content.mjs";
import {
  archivePage,
  chapterPage,
  chroniclesPage,
  characterPage,
  charactersPage,
  galleryPage,
  homePage,
  libraryIndexPage,
  libraryPage,
  notFoundPage,
  sessionPage,
  sessionsIndexPage,
  systemIndexPage,
  systemPage,
  worldEntryPage,
  worldPage,
} from "../src/pages.mjs";
import { currentYear } from "../src/utils.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST_DIR = path.join(ROOT, "dist");
const CONTENT_DIR = path.join(ROOT, "content");

function normalizeBase(value) {
  if (!value) return "";
  let base = `/${String(value).trim().replace(/^\/+|\/+$/g, "")}`;
  if (base === "/") base = "";
  return base;
}

const base = normalizeBase(process.env.BASE_PATH || "");
const siteUrl = (process.env.SITE_URL || "").replace(/\/$/, "");
const repoUrl = process.env.REPO_URL || site.social.repository || "";

function joinUrl(pathname = "/") {
  if (!pathname) return base || "/";
  if (/^(https?:|mailto:|tel:|#)/i.test(pathname)) return pathname;
  if (pathname.startsWith("/")) return `${base}${pathname}`;
  return `${base}/${pathname}`;
}

async function walkFiles(directory, root = directory) {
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
      files.push(...(await walkFiles(fullPath, root)));
    } else if (entry.isFile()) {
      files.push(`/${path.relative(root, fullPath).split(path.sep).join("/")}`);
    }
  }
  return files;
}

async function writePage(route, html) {
  const clean = route.replace(/^\/+/, "");
  const isFileRoute = clean.endsWith(".html");
  const relative = isFileRoute
    ? clean
    : clean === "" || clean.endsWith("/")
      ? `${clean}index.html`
      : `${clean}/index.html`;
  const destination = path.join(DIST_DIR, relative);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, html, "utf8");
  return `/${relative}`;
}

function chronologicalChapters(chapters) {
  return [...chapters].sort((a, b) => {
    const dateA = a.dateObj?.getTime() ?? 0;
    const dateB = b.dateObj?.getTime() ?? 0;
    if (dateA !== dateB) return dateA - dateB;
    return (a.orderNum ?? 9999) - (b.orderNum ?? 9999);
  });
}

function prettifyFilename(filename) {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

async function main() {
  console.log(`\nCrônicas do Wasteland — build`);
  console.log(`BASE_PATH: ${base || "(raiz)"}`);

  await fs.rm(DIST_DIR, { recursive: true, force: true });
  await fs.mkdir(DIST_DIR, { recursive: true });
  await fs.cp(PUBLIC_DIR, DIST_DIR, { recursive: true });

  const distFiles = await walkFiles(DIST_DIR);
  const assetSet = new Set(distFiles);

  const ctx = {
    base,
    site,
    siteUrl,
    repoUrl,
    year: currentYear(),
    url: joinUrl,
    hasAsset(sitePath) {
      if (!sitePath) return false;
      return assetSet.has(sitePath.startsWith("/") ? sitePath : `/${sitePath}`);
    },
  };

  const content = await loadSiteContent({ contentDir: CONTENT_DIR, base });
  for (const warning of content.warnings) console.warn(`aviso: ${warning}`);

  // --- validação de imagens e referências ------------------------------------------------
  const missingImages = new Set();
  const imageCandidates = [];
  for (const collection of [content.cronicas, content.personagens, content.mundo, content.sistema, content.biblioteca, content.sessoes]) {
    for (const item of collection) {
      if (item.image) imageCandidates.push([item.image, item.sourceFile]);
      if (item.retrato) imageCandidates.push([item.retrato, item.sourceFile]);
      if (item.imagem) imageCandidates.push([item.imagem, item.sourceFile]);
      for (const galleryImage of item.galeria || []) {
        if (galleryImage.src) imageCandidates.push([galleryImage.src, item.sourceFile]);
      }
    }
  }
  for (const [image, sourceFile] of imageCandidates) {
    if (/^https?:\/\//i.test(image)) continue;
    if (!ctx.hasAsset(image)) missingImages.add(`${image} (${sourceFile})`);
  }
  if (missingImages.size) {
    console.warn("aviso: imagens não encontradas em public/:");
    for (const image of missingImages) console.warn(`  - ${image}`);
  }
  for (const session of content.sessoes) {
    if (session.cronica && !content.maps.cronicas.has(session.cronica)) {
      console.warn(`aviso: ${session.sourceFile} aponta para a crônica inexistente "${session.cronica}".`);
    }
  }

  const galleryGroups = await collectGallery({ ctx, content, contentDir: CONTENT_DIR, publicDir: PUBLIC_DIR });

  // --- geração das páginas ---------------------------------------------------------------
  const outputs = [];

  outputs.push(["home", await writePage("/", homePage(ctx, content))]);
  outputs.push(["cronicas", await writePage("/cronicas/", chroniclesPage(ctx, content))]);

  const chronological = chronologicalChapters(content.cronicas);
  for (const chapter of chronological) {
    outputs.push([
      `cronica:${chapter.slug}`,
      await writePage(
        chapter.pagePath,
        chapterPage(ctx, content, chapter, {
          previous: chronological[chronological.indexOf(chapter) - 1] || null,
          next: chronological[chronological.indexOf(chapter) + 1] || null,
        }),
      ),
    ]);
  }

  outputs.push(["personagens", await writePage("/personagens/", charactersPage(ctx, content))]);
  for (const character of content.personagens) {
    outputs.push([
      `personagem:${character.slug}`,
      await writePage(character.pagePath, characterPage(ctx, content, character)),
    ]);
  }

  outputs.push(["mundo", await writePage("/mundo/", worldPage(ctx, content))]);
  for (const entry of content.mundo) {
    outputs.push([
      `mundo:${entry.slug}`,
      await writePage(entry.pagePath, worldEntryPage(ctx, content, entry)),
    ]);
  }

  outputs.push(["sistema", await writePage("/sistema/", systemIndexPage(ctx, content))]);
  for (const page of content.sistema) {
    outputs.push([`sistema:${page.slug}`, await writePage(page.pagePath, systemPage(ctx, content, page))]);
  }

  outputs.push(["arquivo", await writePage("/arquivo/", archivePage(ctx, content))]);
  outputs.push(["sessoes", await writePage("/sessoes/", sessionsIndexPage(ctx, content))]);
  for (const session of content.sessoes) {
    outputs.push([`sessao:${session.slug}`, await writePage(session.pagePath, sessionPage(ctx, content, session))]);
  }
  outputs.push(["biblioteca", await writePage("/biblioteca/", libraryIndexPage(ctx, content))]);
  for (const doc of content.biblioteca) {
    outputs.push([`documento:${doc.slug}`, await writePage(doc.pagePath, libraryPage(ctx, content, doc))]);
  }
  outputs.push(["galeria", await writePage("/galeria/", galleryPage(ctx, galleryGroups))]);
  outputs.push(["404", await writePage("/404.html", notFoundPage(ctx))]);

  // --- busca ------------------------------------------------------------------------------
  const searchIndex = buildSearchIndex(content, ctx);
  await fs.writeFile(
    path.join(DIST_DIR, "search-index.json"),
    JSON.stringify(searchIndex),
    "utf8",
  );

  // --- sitemap e robots (quando SITE_URL estiver configurada) ------------------------------
  if (siteUrl) {
    const siteBase = `${siteUrl}${base}`;
    const paths = new Set(["/"]);
    for (const [, written] of outputs) {
      const route = written.replace(/index\.html$/, "").replace(/404\.html$/, "");
      if (route !== "/404" && route) paths.add(route);
    }
    const urls = [...paths]
      .sort()
      .map((route) => `  <url><loc>${siteBase}${route}</loc></url>`)
      .join("\n");
    await fs.writeFile(
      path.join(DIST_DIR, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      "utf8",
    );
    await fs.writeFile(
      path.join(DIST_DIR, "robots.txt"),
      `User-agent: *\nAllow: /\nSitemap: ${siteBase}/sitemap.xml\n`,
      "utf8",
    );
  }

  const fileCount = (await walkFiles(DIST_DIR)).length;
  const images = distFiles.filter((file) => /^\/assets\/img\/(?!thumbs\/).+\.(webp|png|jpe?g|svg)$/i.test(file)).length;
  console.log(`\nPáginas geradas: ${outputs.length}`);
  console.log(`Crônicas: ${content.cronicas.length} | Personagens: ${content.personagens.length} | Dossiês: ${content.mundo.length}`);
  console.log(`Sistema: ${content.sistema.length} | Documentos: ${content.biblioteca.length} | Sessões: ${content.sessoes.length}`);
  console.log(`Galeria: ${galleryGroups.reduce((sum, group) => sum + group.images.length, 0)} imagens em ${images} arquivos`);
  console.log(`Busca: ${searchIndex.length} registros indexados`);
  console.log(`Arquivos em dist/: ${fileCount}`);
  console.log(`Build concluído.\n`);
}

main().catch((error) => {
  console.error("\nFalha no build:");
  console.error(error);
  process.exitCode = 1;
});
