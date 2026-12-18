import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";
import { worldTypeOrder, worldTypes } from "./config.mjs";
import {
  excerpt,
  parseDate,
  readingMinutes,
  slugify,
  sortByOrder,
  stripHtml,
  stripMarkdown,
  toArray,
} from "./utils.mjs";

const COLLECTIONS = {
  cronicas: {
    dir: "cronicas",
    section: "cronicas",
    kind: "cronica",
    kindLabel: "Crônica",
    sectionLabel: "Crônicas",
    urlBase: "/cronicas/",
    sort: (a, b) => {
      const aDate = a.dateObj?.getTime() ?? 0;
      const bDate = b.dateObj?.getTime() ?? 0;
      if (aDate !== bDate) return bDate - aDate;
      return (a.orderNum ?? 9999) - (b.orderNum ?? 9999);
    },
  },
  personagens: {
    dir: "personagens",
    section: "equipe",
    kind: "personagem",
    kindLabel: "Personagem",
    sectionLabel: "Equipe",
    urlBase: "/personagens/",
    sort: (a, b) => {
      const activeA = a.status === "Ativo" ? 0 : 1;
      const activeB = b.status === "Ativo" ? 0 : 1;
      if (activeA !== activeB) return activeA - activeB;
      return sortByOrder(a, b);
    },
  },
  mundo: {
    dir: "mundo",
    section: "mundo",
    kind: "mundo",
    sectionLabel: "Mundo",
    urlBase: "/mundo/",
    sort: (a, b) => {
      const typeA = worldTypeOrder.indexOf(a.tipo);
      const typeB = worldTypeOrder.indexOf(b.tipo);
      if (typeA !== typeB) return typeA - typeB;
      return sortByOrder(a, b);
    },
  },
  sistema: {
    dir: "sistema",
    section: "sistema",
    kind: "sistema",
    kindLabel: "Sistema",
    sectionLabel: "Sistema",
    urlBase: "/sistema/",
    sort: sortByOrder,
  },
  biblioteca: {
    dir: "biblioteca",
    section: "arquivo",
    kind: "documento",
    kindLabel: "Documento",
    sectionLabel: "Arquivo",
    urlBase: "/biblioteca/",
    sort: sortByOrder,
  },
  sessoes: {
    dir: "sessoes",
    section: "arquivo",
    kind: "sessao",
    kindLabel: "Sessão",
    sectionLabel: "Arquivo",
    urlBase: "/sessoes/",
    sort: (a, b) => {
      const aDate = a.dateObj?.getTime() ?? 0;
      const bDate = b.dateObj?.getTime() ?? 0;
      return bDate - aDate;
    },
  },
};

async function walk(directory) {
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
      files.push(...(await walk(fullPath)));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".md")) {
      files.push(fullPath);
    }
  }
  return files;
}

/**
 * Acrescenta IDs em h2/h3 e devolve o sumário.
 */
function addHeadingIdsAndToc(html) {
  const used = new Map();
  const toc = [];
  const withIds = html.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g, (match, level, attrs, inner) => {
    const text = stripHtml(inner);
    const existing = attrs.match(/\bid="([^"]+)"/);
    let id = existing ? existing[1] : slugify(text) || "secao";
    const count = used.get(id) || 0;
    used.set(id, count + 1);
    if (!existing && count > 0) {
      id = `${id}-${count + 1}`;
    }
    toc.push({ level: Number(level), id, text });
    const cleanAttrs = existing ? attrs : `${attrs} id="${id}"`;
    return `<h${level}${cleanAttrs}>${inner}</h${level}>`;
  });
  return { html: withIds, toc };
}

export function decorateMarkdown(html, base = "") {
  let output = String(html);

  // Links e imagens escritos como caminhos do site (ex.: /personagens/...) ganham o base do Pages.
  output = output.replace(/\b(href|src)="\/(?!\/)([^"]*)"/g, (match, attribute, rest) => {
    const prefix = base ? `${base}/` : "/";
    return `${attribute}="${prefix}${rest}"`;
  });

  // Links externos abrem em outra aba.
  output = output.replace(/<a href="(https?:\/\/[^"]+)"([^>]*)>/g, (match, href, attrs) => {
    if (/target=/.test(attrs)) return match;
    return `<a href="${href}" target="_blank" rel="noopener noreferrer"${attrs}>`;
  });

  // Imagens de conteúdo carregam de forma preguiçosa.
  output = output.replace(/<img\b((?![^>]*\bloading=)[^>]*)>/g, '<img loading="lazy" decoding="async"$1>');

  // Tabelas largas ganham rolagem horizontal em telas pequenas.
  output = output.replace(/<table>/g, '<div class="table-wrap"><table>');
  output = output.replace(/<\/table>/g, "</table></div>");

  return output;
}

function markdownToHtml(markdown, base) {
  const parsed = marked.parse(markdown, {
    gfm: true,
    breaks: false,
    async: false,
  });
  const withIds = addHeadingIdsAndToc(parsed);
  return {
    html: decorateMarkdown(withIds.html, base),
    toc: withIds.toc,
  };
}

function baseItem(data, meta, content, base, filePath) {
  if (!data.titulo) {
    throw new Error(`O arquivo ${filePath} precisa de um campo "titulo" no frontmatter.`);
  }
  const slug = data.slug ? String(data.slug) : path.basename(filePath, ".md");
  const rendered = markdownToHtml(content, base);
  const plainText = stripHtml(rendered.html) || stripMarkdown(content);
  const image = data.imagem ? String(data.imagem) : "";
  return {
    ...data,
    slug,
    title: String(data.titulo),
    subtitle: data.subtitulo ? String(data.subtitulo) : "",
    summary: data.resumo ? String(data.resumo) : excerpt(content, 220),
    image,
    imageAlt: data.imagem_alt ? String(data.imagem_alt) : String(data.titulo),
    tags: toArray(data.tags).map(String),
    dateObj: parseDate(data.data),
    orderNum: data.ordem !== undefined ? Number(data.ordem) : null,
    content,
    html: rendered.html,
    toc: rendered.toc,
    plainText,
    readMinutes: readingMinutes(plainText),
    sourceFile: filePath,
    pagePath: `${meta.urlBase}${slug}/`,
    section: meta.section,
    sectionLabel: meta.sectionLabel,
    kind: meta.kind,
    kindLabel: meta.kindLabel || "Registro",
  };
}

export async function loadSiteContent({ contentDir, base = "" }) {
  const content = {};
  const warnings = [];

  for (const [collection, meta] of Object.entries(COLLECTIONS)) {
    const directory = path.join(contentDir, meta.dir);
    const files = (await walk(directory)).sort((a, b) => a.localeCompare(b, "pt-BR"));
    const items = [];

    for (const filePath of files) {
      const raw = await fs.readFile(filePath, "utf8");
      const { data, content: body } = matter(raw);
      if (data.draft === true) continue;

      const item = baseItem(data, meta, body, base, filePath);

      if (collection === "mundo") {
        if (!data.tipo || !worldTypes[data.tipo]) {
          throw new Error(
            `O dossiê "${item.title}" (${filePath}) precisa de "tipo" válido: ${worldTypeOrder.join(", ")}.`,
          );
        }
        item.tipo = data.tipo;
        item.kindLabel = worldTypes[data.tipo].label;
        item.icon = worldTypes[data.tipo].icon;
        item.ficha = Array.isArray(data.ficha) ? data.ficha : [];
        item.galeria = Array.isArray(data.galeria) ? data.galeria : [];
      }

      if (collection === "personagens") {
        item.ficha = Array.isArray(data.ficha) ? data.ficha : [];
        item.atributos = data.atributos && typeof data.atributos === "object" ? data.atributos : {};
        item.especialidades =
          data.especialidades && typeof data.especialidades === "object" ? data.especialidades : {};
        item.perks = Array.isArray(data.perks) ? data.perks : [];
        item.equipamento = Array.isArray(data.equipamento) ? data.equipamento : [];
        item.itens = toArray(data.itens).map(String);
        item.status = data.status ? String(data.status) : "Ativo";
        item.player = data.jogador ? String(data.jogador) : "";
        item.role = data.funcao ? String(data.funcao) : "";
      }

      if (collection === "biblioteca") {
        item.docType = data.categoria ? String(data.categoria) : "Documento";
        item.kindLabel = item.docType;
      }

      items.push(item);
    }

    const sorted = items.sort((a, b) => {
      if (collection === "cronicas") return meta.sort(a, b);
      if (collection === "personagens") return meta.sort(a, b);
      if (collection === "mundo") return meta.sort(a, b);
      return meta.sort(a, b);
    });

    const seen = new Set();
    for (const item of sorted) {
      if (seen.has(item.slug)) {
        throw new Error(`Slug duplicado em ${meta.dir}: "${item.slug}"`);
      }
      seen.add(item.slug);
    }

    content[collection] = sorted;
  }

  const personagensBySlug = new Map(content.personagens.map((item) => [item.slug, item]));
  const mundoBySlug = new Map(content.mundo.map((item) => [item.slug, item]));
  const cronicasBySlug = new Map(content.cronicas.map((item) => [item.slug, item]));
  const bibliotecaBySlug = new Map(content.biblioteca.map((item) => [item.slug, item]));
  const sistemaBySlug = new Map(content.sistema.map((item) => [item.slug, item]));
  const sessoesBySlug = new Map(content.sessoes.map((item) => [item.slug, item]));

  // Participantes das crônicas/sessões: slugs que não existem viram aviso, não quebram o build.
  for (const collection of ["cronicas", "sessoes"]) {
    for (const item of content[collection]) {
      item.participantes = toArray(item.participantes).map(String);
      for (const slug of item.participantes) {
        if (!personagensBySlug.has(slug)) {
          warnings.push(
            `${item.sourceFile}: participante "${slug}" não existe em content/personagens/.`,
          );
        }
      }
    }
  }

  return {
    ...content,
    maps: {
      personagens: personagensBySlug,
      mundo: mundoBySlug,
      cronicas: cronicasBySlug,
      biblioteca: bibliotecaBySlug,
      sistema: sistemaBySlug,
      sessoes: sessoesBySlug,
    },
    warnings,
  };
}

/**
 * Monta o índice de busca. O texto integral fica no JSON para a busca instantânea.
 */
export function buildSearchIndex(content, ctx) {
  const index = [];

  const add = (item, { kind, kindLabel, group, url, text }) => {
    index.push({
      title: item.title,
      subtitle: item.subtitle || "",
      summary: item.summary || "",
      kind,
      kindLabel,
      group,
      tags: item.tags || [],
      url,
      text: text || item.plainText || "",
      date: item.data || "",
      image: item.image || item.retrato || "",
    });
  };

  for (const item of content.cronicas) {
    add(item, {
      kind: "cronica",
      kindLabel: "Crônica",
      group: "Crônicas",
      url: ctx.url(item.pagePath),
      text:
        `${item.plainText} ` +
        item.participantes
          .map((slug) => content.maps.personagens.get(slug)?.title || "")
          .join(" "),
    });
  }

  for (const item of content.personagens) {
    add(item, {
      kind: "personagem",
      kindLabel: "Personagem",
      group: "Equipe",
      url: ctx.url(item.pagePath),
      text: `${item.plainText} ${item.player} ${item.role}`,
    });
  }

  for (const item of content.mundo) {
    add(item, {
      kind: item.tipo,
      kindLabel: worldTypes[item.tipo]?.label || "Dossiê",
      group: "Mundo",
      url: ctx.url(item.pagePath),
    });
  }

  for (const item of content.sistema) {
    add(item, {
      kind: "sistema",
      kindLabel: "Sistema",
      group: "Sistema",
      url: ctx.url(item.pagePath),
    });
  }

  for (const item of content.biblioteca) {
    add(item, {
      kind: "documento",
      kindLabel: item.docType,
      group: "Arquivo",
      url: ctx.url(item.pagePath),
    });
  }

  for (const item of content.sessoes) {
    add(item, {
      kind: "sessao",
      kindLabel: "Sessão",
      group: "Arquivo",
      url: ctx.url(item.pagePath),
    });
  }

  return index;
}


