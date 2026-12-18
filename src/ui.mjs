import { site, worldTypes } from "./config.mjs";
import { icon, vaultMark } from "./icons.mjs";
import {
  escapeHtml,
  excerpt,
  formatDate,
  initials,
  normalizeText,
  padNumber,
  toArray,
} from "./utils.mjs";

// ---------------------------------------------------------------------------
// Imagens
// ---------------------------------------------------------------------------

export function thumbnailPath(src = "") {
  return src.startsWith("/assets/img/") ? src.replace("/assets/img/", "/assets/img/thumbs/") : src;
}

export function imageTag(ctx, src, alt = "", options = {}) {
  const {
    variant = "card",
    className = "",
    loading = "lazy",
    sizes = "",
    fetchPriority = "",
    ariaHidden = false,
  } = options;
  if (!src) return "";
  const external = /^https?:\/\//i.test(src);
  const thumb = thumbnailPath(src);
  const useThumb = variant === "card" && ctx.hasAsset(thumb);
  const chosen = useThumb ? thumb : src;
  const finalSrc = external ? chosen : ctx.url(chosen);
  const attributes = [
    `src="${escapeHtml(finalSrc)}"`,
    `alt="${escapeHtml(alt)}"`,
    `class="${escapeHtml(className)}"`,
    `loading="${loading}"`,
    "decoding=\"async\"",
    sizes ? `sizes="${escapeHtml(sizes)}"` : "",
    fetchPriority ? `fetchpriority="${escapeHtml(fetchPriority)}"` : "",
    ariaHidden ? 'aria-hidden="true"' : "",
  ].filter(Boolean);
  return `<img ${attributes.join(" ")}>`;
}

export function maybeImage(ctx, src, alt, options = {}) {
  if (!src) return "";
  return imageTag(ctx, src, alt, options);
}

// ---------------------------------------------------------------------------
// Pequenos utilitários de apresentação
// ---------------------------------------------------------------------------

export function chapterNumber(chapter) {
  const value = chapter.numero ?? chapter.orderNum;
  return Number.isFinite(Number(value)) ? padNumber(value, 3) : "—";
}

export function getFichaValue(item, labels) {
  const sought = toArray(labels).map((label) => normalizeText(label));
  const row = (item.ficha || []).find((entry) => sought.includes(normalizeText(entry.rotulo)));
  return row ? String(row.valor) : "";
}

export function typeMeta(tipo) {
  return worldTypes[tipo] || { label: "Registro", icon: "file", plural: "Registros" };
}

export function typeBadge(tipo, label, extraClass = "") {
  const meta = typeMeta(tipo);
  return `<span class="badge badge--${escapeHtml(tipo)} ${extraClass}">${icon(meta.icon, "icon icon--xs")} ${escapeHtml(label || meta.label)}</span>`;
}

export function statusBadge(status) {
  const normalized = normalizeText(status);
  const variant = normalized.includes("ativo")
    ? "active"
    : normalized.includes("arquivo")
      ? "archive"
      : normalized.includes("morto") || normalized.includes("falecido")
        ? "danger"
        : "neutral";
  return `<span class="status status--${variant}"><span class="status__dot" aria-hidden="true"></span>${escapeHtml(status)}</span>`;
}

export function tags(ctx, values, limit = null) {
  const list = toArray(values);
  const shown = limit ? list.slice(0, limit) : list;
  if (!shown.length) return "";
  return `<ul class="tag-list" aria-label="Etiquetas">${shown
    .map((tag) => `<li class="tag">#${escapeHtml(tag)}</li>`)
    .join("")}${limit && list.length > limit ? `<li class="tag tag--more">+${list.length - limit}</li>` : ""}</ul>`;
}

export function breadcrumbs(ctx, items) {
  return `<nav class="breadcrumbs" aria-label="Trilha de navegação"><ol>${items
    .map((item, index) => {
      const isLast = index === items.length - 1;
      if (isLast || !item.href) {
        return `<li aria-current="page">${escapeHtml(item.label)}</li>`;
      }
      return `<li><a href="${ctx.url(item.href)}">${escapeHtml(item.label)}</a></li>`;
    })
    .join("")}</ol></nav>`;
}

export function sectionHeading(eyebrow, title, description = "", options = {}) {
  const { href = "", linkLabel = "", id = "" } = options;
  return `<header class="section-heading"${id ? ` id="${escapeHtml(id)}"` : ""}>
    <div class="section-heading__copy">
      ${eyebrow ? `<p class="eyebrow">${escapeHtml(eyebrow)}</p>` : ""}
      <h2>${escapeHtml(title)}</h2>
      ${description ? `<p class="section-heading__desc">${escapeHtml(description)}</p>` : ""}
    </div>
    ${href ? `<a class="text-link" href="${href}">${escapeHtml(linkLabel || "Ver tudo")}${icon("arrow-right", "icon icon--xs")}</a>` : ""}
  </header>`;
}

export function pageIntro(ctx, { eyebrow, title, description = "", meta = "", breadcrumbs: trail = [] }) {
  return `<header class="page-intro">
    <div class="container">
      ${trail.length ? breadcrumbs(ctx, trail) : ""}
      <p class="eyebrow">${escapeHtml(eyebrow)}</p>
      <h1>${escapeHtml(title)}</h1>
      ${description ? `<p class="page-intro__desc">${escapeHtml(description)}</p>` : ""}
      ${meta ? `<div class="page-intro__meta">${meta}</div>` : ""}
    </div>
  </header>`;
}

export function participantChips(ctx, content, participantSlugs, { small = false } = {}) {
  const slugs = toArray(participantSlugs);
  if (!slugs.length) return "";
  return `<ul class="participant-list ${small ? "participant-list--small" : ""}">${slugs
    .map((slug) => {
      const character = content.maps.personagens.get(slug);
      if (!character) {
        return `<li class="participant participant--missing">${escapeHtml(slug)}</li>`;
      }
      return `<li><a class="participant" href="${ctx.url(character.pagePath)}">
        <span class="participant__thumb">${imageTag(ctx, character.retrato, "", { loading: "lazy" })}</span>
        <span>${escapeHtml(character.title)}</span>
      </a></li>`;
    })
    .join("")}</ul>`;
}

export function placeholderMedia(title, iconName = "file", size = "") {
  return `<div class="placeholder-media ${size ? `placeholder-media--${size}` : ""}" aria-hidden="true">
    <span class="placeholder-media__icon">${icon(iconName, "icon")}</span>
    <span class="placeholder-media__initials">${escapeHtml(initials(title))}</span>
    <span class="placeholder-media__lines"></span>
  </div>`;
}

// ---------------------------------------------------------------------------
// Cartões
// ---------------------------------------------------------------------------

export function chapterCard(ctx, chapter, { featured = false } = {}) {
  const image = chapter.image
    ? imageTag(ctx, chapter.image, chapter.imageAlt, {
        variant: "card",
        loading: featured ? "eager" : "lazy",
        fetchPriority: featured ? "high" : "",
      })
    : placeholderMedia(chapter.title, "book");
  const number = chapterNumber(chapter);
  return `<article class="chapter-card card ${featured ? "chapter-card--featured" : ""}">
    <a class="chapter-card__media" href="${ctx.url(chapter.pagePath)}" aria-label="Ler ${escapeHtml(chapter.title)}" tabindex="-1">
      ${image}
      <span class="chapter-card__stamp">CRÔNICA ${escapeHtml(number)}</span>
    </a>
    <div class="chapter-card__body">
      <div class="meta-line">
        <span>${icon("calendar", "icon icon--xs")} <time datetime="${formatDate(chapter.date, "iso")}">${formatDate(chapter.date, "short")}</time></span>
        ${chapter.arco ? `<span class="meta-line__sep" aria-hidden="true">/</span><span>${escapeHtml(chapter.arco)}</span>` : ""}
      </div>
      <h3 class="chapter-card__title"><a href="${ctx.url(chapter.pagePath)}">${escapeHtml(chapter.title)}</a></h3>
      ${chapter.subtitle ? `<p class="chapter-card__subtitle">${escapeHtml(chapter.subtitle)}</p>` : ""}
      <p class="chapter-card__summary">${escapeHtml(chapter.summary)}</p>
      <div class="chapter-card__footer">
        <span class="meta-line__item">${icon("clock", "icon icon--xs")} ${chapter.readMinutes} min de leitura</span>
        <span class="chapter-card__cta">Ler crônica ${icon("arrow-right", "icon icon--xs")}</span>
      </div>
    </div>
  </article>`;
}

export function characterCard(ctx, character) {
  const active = normalizeText(character.status).includes("ativo");
  const image = character.retrato
    ? imageTag(ctx, character.retrato, character.retrato_alt || character.title, {
        variant: "card",
        className: "agent-card__img",
      })
    : placeholderMedia(character.title, "users", "portrait");
  return `<article class="agent-card card ${active ? "agent-card--active" : "agent-card--archive"}">
    <a class="agent-card__media" href="${ctx.url(character.pagePath)}" aria-label="Abrir ficha de ${escapeHtml(character.title)}" tabindex="-1">
      ${image}
      <span class="agent-card__status">${statusBadge(character.status)}</span>
    </a>
    <div class="agent-card__body">
      <p class="eyebrow">${icon("shield", "icon icon--xs")} ${escapeHtml(character.role || "Agente")}</p>
      <h3><a href="${ctx.url(character.pagePath)}">${escapeHtml(character.title)}</a></h3>
      ${character.player ? `<p class="agent-card__player">Jogador: ${escapeHtml(character.player)}</p>` : ""}
      <p class="agent-card__summary">${escapeHtml(character.summary)}</p>
      <div class="agent-card__footer">
        <span>${character.readMinutes} min</span>
        <span class="link-more">Abrir ficha ${icon("arrow-right", "icon icon--xs")}</span>
      </div>
    </div>
  </article>`;
}

export function worldCard(ctx, entry) {
  const meta = typeMeta(entry.tipo);
  const image = entry.image
    ? imageTag(ctx, entry.image, entry.imageAlt || entry.title, { variant: "card" })
    : placeholderMedia(entry.title, meta.icon);
  return `<article class="dossier-card card" data-world-card data-tipo="${escapeHtml(entry.tipo)}">
    <a class="dossier-card__media" href="${ctx.url(entry.pagePath)}" tabindex="-1" aria-label="Abrir dossiê de ${escapeHtml(entry.title)}">
      ${image}
      <span class="dossier-card__type">${typeBadge(entry.tipo, entry.kindLabel)}</span>
    </a>
    <div class="dossier-card__body">
      <h3><a href="${ctx.url(entry.pagePath)}">${escapeHtml(entry.title)}</a></h3>
      ${entry.subtitle ? `<p class="dossier-card__subtitle">${escapeHtml(entry.subtitle)}</p>` : ""}
      <p class="dossier-card__summary">${escapeHtml(entry.summary)}</p>
      <span class="link-more">Ver registro ${icon("arrow-right", "icon icon--xs")}</span>
    </div>
  </article>`;
}

export function docCard(ctx, doc) {
  const image = doc.image
    ? imageTag(ctx, doc.image, doc.imageAlt || doc.title, { variant: "card" })
    : placeholderMedia(doc.title, "file");
  return `<article class="doc-card card">
    <a class="doc-card__media" href="${ctx.url(doc.pagePath)}" tabindex="-1" aria-label="Ler ${escapeHtml(doc.title)}">${image}</a>
    <div class="doc-card__body">
      <p class="eyebrow">${escapeHtml(doc.docType || "Documento")}</p>
      <h3><a href="${ctx.url(doc.pagePath)}">${escapeHtml(doc.title)}</a></h3>
      ${doc.subtitle ? `<p class="doc-card__subtitle">${escapeHtml(doc.subtitle)}</p>` : ""}
      <p>${escapeHtml(doc.summary)}</p>
      <span class="link-more">Abrir documento ${icon("arrow-right", "icon icon--xs")}</span>
    </div>
  </article>`;
}

export function sessionCard(ctx, session, content) {
  const chapter = session.cronica ? content.maps.cronicas.get(session.cronica) : null;
  return `<article class="session-card card">
    <div class="session-card__date">
      <span class="session-card__day">${formatDate(session.data, "short").split(".")[0]}</span>
      <span class="session-card__month">${formatDate(session.data, "short").split(".")[1]}/${formatDate(session.data, "short").split(".")[2]}</span>
    </div>
    <div class="session-card__body">
      <p class="eyebrow">${icon("radio", "icon icon--xs")} Sessão registrada</p>
      <h3><a href="${ctx.url(session.pagePath)}">${escapeHtml(session.title)}</a></h3>
      <p>${escapeHtml(session.summary)}</p>
      <div class="session-card__footer">
        ${participantChips(ctx, content, session.participantes, { small: true })}
        ${chapter ? `<a class="text-link" href="${ctx.url(chapter.pagePath)}">Ler crônica ${icon("arrow-right", "icon icon--xs")}</a>` : ""}
      </div>
    </div>
  </article>`;
}

export function systemCard(ctx, page, index) {
  return `<article class="system-card card">
    <div class="system-card__index">${icon("terminal", "icon")}<span>${padNumber(index + 1, 2)}</span></div>
    <p class="eyebrow">${escapeHtml(page.categoria || "Regra da mesa")}</p>
    <h3><a href="${ctx.url(page.pagePath)}">${escapeHtml(page.title)}</a></h3>
    <p>${escapeHtml(page.summary)}</p>
    <span class="link-more">Consultar ${icon("arrow-right", "icon icon--xs")}</span>
  </article>`;
}

// ---------------------------------------------------------------------------
// Layout
// ---------------------------------------------------------------------------

function renderNav(ctx, section) {
  return site.nav
    .map(
      (item) =>
        `<a class="nav__link ${item.id === section ? "is-active" : ""}" href="${ctx.url(item.href)}"${item.id === section ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`,
    )
    .join("");
}

export function layout(ctx, options) {
  const {
    title,
    description = site.description,
    section = "",
    bodyClass = "",
    content = "",
    canonicalPath = "",
    noIndex = false,
    pageId = "",
    image = "",
  } = options;
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — ${site.tagline}`;
  const metaDescription = description || site.description;
  const siteBase = `${ctx.siteUrl || ""}${ctx.base}`;
  const canonical = ctx.siteUrl && canonicalPath ? `${siteBase}${canonicalPath}` : "";
  const socialImage =
    image && ctx.siteUrl ? `${siteBase}${image.startsWith("/") ? image : `/${image}`}` : "";
  const repoUrl = ctx.repoUrl || site.social.repository;
  const nav = renderNav(ctx, section);

  return `<!doctype html>
<html lang="pt-BR" data-base="${escapeHtml(ctx.base)}" data-page="${escapeHtml(pageId)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#070c08">
  ${noIndex ? '<meta name="robots" content="noindex">' : ""}
  ${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">` : ""}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:site_name" content="${escapeHtml(site.name)}">
  <meta property="og:title" content="${escapeHtml(fullTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  ${canonical ? `<meta property="og:url" content="${escapeHtml(canonical)}">` : ""}
  ${socialImage ? `<meta property="og:image" content="${escapeHtml(socialImage)}">` : ""}
  ${socialImage ? '<meta name="twitter:card" content="summary_large_image">' : ""}
  <link rel="icon" href="${ctx.url("/favicon.svg")}" type="image/svg+xml">
  <link rel="preload" href="${ctx.url("/assets/fonts/oswald-normal-400-700-latin.woff2")}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${ctx.url("/assets/css/fonts.css")}">
  <link rel="stylesheet" href="${ctx.url("/assets/css/site.css")}">
  <script>try{var t=localStorage.getItem("cw-theme");if(t==="amber"||t==="green")document.documentElement.dataset.theme=t;}catch(e){}</script>
  <script src="${ctx.url("/assets/js/site.js")}" defer></script>
</head>
<body class="${escapeHtml(bodyClass)}">
  <a class="skip-link" href="#conteudo">Pular para o conteúdo</a>
  <div class="crt-overlay" aria-hidden="true"></div>

  <header class="site-header">
    <div class="utility-bar">
      <div class="container utility-bar__inner">
        <span class="utility-bar__left"><span class="signal-dot" aria-hidden="true"></span> VAULT-TEC // TERMINAL DE ARQUIVO</span>
        <span class="utility-bar__right">ARQUIVO 051 <span aria-hidden="true">·</span> SISTEMA ONLINE <span class="blink" aria-hidden="true">▌</span></span>
      </div>
    </div>
    <div class="header-main">
      <div class="container header-main__inner">
        <a class="brand" href="${ctx.url("/")}" aria-label="${escapeHtml(site.name)} — página inicial">
          <span class="brand__mark">${vaultMark()}</span>
          <span class="brand__text">
            <span class="brand__name">Crônicas</span>
            <span class="brand__sub">do Wasteland</span>
          </span>
        </a>
        <nav class="nav" aria-label="Navegação principal">${nav}</nav>
        <div class="header-actions">
          <button class="theme-toggle icon-button" type="button" id="theme-toggle" aria-label="Alternar cor do terminal" aria-pressed="false" title="Alternar luz do terminal">
            ${icon("theme", "icon")}
          </button>
          <button class="search-trigger" type="button" id="search-open" aria-haspopup="dialog" aria-controls="search-dialog" aria-expanded="false">
            ${icon("search", "icon icon--sm")}<span>Buscar</span><kbd>/</kbd>
          </button>
          <button class="menu-toggle icon-button" type="button" id="menu-toggle" aria-controls="mobile-menu" aria-expanded="false" aria-label="Abrir menu">
            <span class="menu-toggle__open">${icon("menu", "icon")}</span>
            <span class="menu-toggle__close">${icon("close", "icon")}</span>
          </button>
        </div>
      </div>
    </div>
    <div class="mobile-menu" id="mobile-menu" hidden>
      <nav class="container mobile-menu__nav" aria-label="Navegação móvel">
        ${nav}
        <button class="search-trigger search-trigger--mobile" type="button" data-search-open-mobile>
          ${icon("search", "icon icon--sm")}<span>Buscar no arquivo</span>
        </button>
      </nav>
    </div>
  </header>

  <main id="conteudo" class="site-main">
    ${content}
  </main>

  <footer class="site-footer">
    <div class="container site-footer__grid">
      <div class="site-footer__brand">
        <a class="brand brand--footer" href="${ctx.url("/")}">
          <span class="brand__mark">${vaultMark()}</span>
          <span class="brand__text"><span class="brand__name">Crônicas</span><span class="brand__sub">do Wasteland</span></span>
        </a>
        <p>Arquivo de campanha mantido pela mesa. Cada sessão vira um capítulo; cada descoberta, um registro.</p>
      </div>
      <div class="site-footer__links">
        <p class="eyebrow">Acessos rápidos</p>
        <nav aria-label="Links do rodapé">
          <a href="${ctx.url("/cronicas/")}">Crônicas</a>
          <a href="${ctx.url("/mundo/")}">Mundo</a>
          <a href="${ctx.url("/sistema/")}">Sistema</a>
          <a href="${ctx.url("/arquivo/")}">Arquivo</a>
          <a href="${ctx.url("/galeria/")}">Galeria</a>
          <a href="${ctx.url("/arquivos/rpg-fallout-v3.pdf")}">Livro de regras (PDF)</a>
        </nav>
      </div>
      <div class="site-footer__note">
        <p class="eyebrow">Nota do arquivista</p>
        <p>Projeto de fãs, sem fins comerciais. Fallout e seus elementos pertencem à Bethesda Softworks. As histórias, fichas e artes deste arquivo são da nossa mesa.</p>
        <p class="site-footer__meta">Site estático · sem banco de dados <span aria-hidden="true">·</span> ${ctx.year}</p>
        ${repoUrl ? `<a class="text-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">Código e conteúdo no GitHub ${icon("external", "icon icon--xs")}</a>` : ""}
      </div>
    </div>
    <div class="container site-footer__bottom">
      <span>${icon("terminal", "icon icon--xs")} CONEXÃO SEGURA // FIM DO ARQUIVO</span>
      <a class="back-to-top" href="#conteudo">Voltar ao topo ${icon("arrow-left", "icon icon--xs")}</a>
    </div>
  </footer>

  <dialog class="search-dialog" id="search-dialog" aria-labelledby="search-title">
    <div class="search-dialog__frame">
      <header class="search-dialog__head">
        <div>
          <p class="eyebrow">Terminal // consulta</p>
          <h2 id="search-title">Buscar no arquivo</h2>
        </div>
        <button class="icon-button" type="button" id="search-close" aria-label="Fechar busca">${icon("close", "icon")}</button>
      </header>
      <div class="search-field">
        ${icon("search", "icon icon--sm")}
        <input type="search" id="search-input" name="q" placeholder="Nome, lugar, sessão, item..." autocomplete="off" spellcheck="false" aria-controls="search-results" aria-describedby="search-help">
        <kbd>ESC</kbd>
      </div>
      <p class="visually-hidden" id="search-help">Digite para buscar em crônicas, personagens, dossiês, documentos e regras.</p>
      <div class="search-results" id="search-results" aria-live="polite"></div>
      <footer class="search-dialog__footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> navegar</span>
        <span><kbd>Enter</kbd> abrir</span>
        <span><kbd>Esc</kbd> fechar</span>
      </footer>
    </div>
  </dialog>

  <dialog class="lightbox" id="lightbox" aria-label="Visualizador de imagem">
    <div class="lightbox__frame">
      <button class="lightbox__close icon-button" type="button" data-lightbox-close aria-label="Fechar imagem">${icon("close", "icon")}</button>
      <img id="lightbox-image" src="" alt="">
      <p class="lightbox__caption" id="lightbox-caption"></p>
    </div>
  </dialog>
</body>
</html>`;
}
