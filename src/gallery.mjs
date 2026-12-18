import fs from "node:fs/promises";
import path from "node:path";
import { galleryTitles } from "./config.mjs";
import { excerpt, toArray } from "./utils.mjs";

const GROUPS = [
  {
    dir: "personagens",
    title: "Equipe",
    eyebrow: "A mesa // fichas de agente",
    href: "/personagens/",
    linkLabel: "Ver fichas",
  },
  {
    dir: "npcs",
    title: "NPCs",
    eyebrow: "Mundo // pessoas",
    href: "/mundo/?tipo=npc",
    linkLabel: "Ver NPCs",
  },
  {
    dir: "ameacas",
    title: "Ameaças",
    eyebrow: "Mundo // perigo",
    href: "/mundo/?tipo=ameaca",
    linkLabel: "Ver ameaças",
  },
  {
    dir: "cenario",
    title: "Cenários",
    eyebrow: "Mundo // coordenadas",
    href: "/mundo/?tipo=lugar",
    linkLabel: "Ver lugares",
  },
  {
    dir: "acervo",
    title: "Acervo visual",
    eyebrow: "Arte // referência",
    href: "/arquivo/",
    linkLabel: "Voltar ao arquivo",
  },
];

function prettifyFilename(filename) {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function register(map, src, info, { keepExisting = false } = {}) {
  if (!src) return;
  if (keepExisting && map.has(src)) return;
  map.set(src, info);
}

export async function collectGallery({ ctx, content, publicDir }) {
  const imageInfo = new Map();

  // Galeria declarada nos próprios dossiês (imagens secundárias).
  for (const collection of [content.mundo, content.personagens, content.biblioteca, content.sessoes, content.cronicas]) {
    for (const item of collection) {
      for (const galleryItem of item.galeria || []) {
        const src = galleryItem.src || galleryItem.imagem;
        register(imageInfo, src, {
          title: galleryItem.titulo || item.title,
          caption: galleryItem.legenda || "",
          href: item.pagePath,
        });
      }
    }
  }

  // Títulos e vínculos manuais para artes que não têm dossiê próprio.
  for (const [key, info] of Object.entries(galleryTitles)) {
    register(imageInfo, `/assets/img/${key}`, {
      title: info.titulo,
      caption: info.legenda || "",
      href: info.href || "",
    });
  }

  // Retratos e imagens principais dos dossiês.
  for (const character of content.personagens) {
    register(imageInfo, character.retrato, {
      title: character.title,
      caption: character.role || character.subtitle || "",
      href: character.pagePath,
    });
  }
  for (const entry of content.mundo) {
    register(imageInfo, entry.image, {
      title: entry.title,
      caption: entry.subtitle || excerpt(entry.summary, 100),
      href: entry.pagePath,
    });
  }
  for (const collection of [content.cronicas, content.biblioteca, content.sessoes]) {
    for (const item of collection) {
      register(imageInfo, item.image, {
        title: item.title,
        caption: item.subtitle || "",
        href: item.pagePath,
      });
    }
  }

  const groups = [];

  for (const group of GROUPS) {
    const directory = path.join(publicDir, "assets", "img", group.dir);
    let filenames;
    try {
      filenames = await fs.readdir(directory, { withFileTypes: true });
    } catch {
      continue;
    }
    const files = filenames
      .filter((entry) => entry.isFile() && /\.(webp|png|jpe?g|gif|svg)$/i.test(entry.name))
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b, "pt-BR"));

    const images = files.map((filename) => {
      const src = `/assets/img/${group.dir}/${filename}`;
      const info = imageInfo.get(src);
      return {
        src,
        title: info?.title || prettifyFilename(filename),
        caption: info?.caption || "",
        href: info?.href || "",
      };
    });

    if (images.length) groups.push({ ...group, images });
  }

  return groups;
}
