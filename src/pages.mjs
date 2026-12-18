import { featuredWorld, site, worldTypeOrder, worldTypes } from "./config.mjs";
import { icon, vaultMark } from "./icons.mjs";
import { layout } from "./ui.mjs";
import {
  chapterCard,
  characterCard,
  chapterNumber,
  docCard,
  imageTag,
  pageIntro,
  participantChips,
  placeholderMedia,
  sectionHeading,
  sessionCard,
  statusBadge,
  systemCard,
  tags,
  typeBadge,
  typeMeta,
  worldCard,
} from "./ui.mjs";
import { escapeHtml, formatDate, sortByOrder, toArray } from "./utils.mjs";

// ---------------------------------------------------------------------------
// Auxiliares de página
// ---------------------------------------------------------------------------

function articleToc(toc, label = "Nesta página") {
  if (!toc?.length) return "";
  return `<nav class="toc" aria-label="${escapeHtml(label)}">
    <p class="eyebrow">${escapeHtml(label)}</p>
    <ul class="toc__list">
      ${toc
        .map(
          (heading) =>
            `<li class="toc__item toc__item--h${heading.level}"><a href="#${escapeHtml(heading.id)}">${escapeHtml(heading.text)}</a></li>`,
        )
        .join("")}
    </ul>
  </nav>`;
}

function notice(message, variant = "info", title = "") {
  return `<div class="notice notice--${variant}" role="note">
    ${icon(variant === "warning" ? "warning" : "file", "icon")}
    <div>${title ? `<strong>${escapeHtml(title)}</strong>` : ""}<p>${message}</p></div>
  </div>`;
}

function readingAside(toc, extra = "", label = "Nesta página") {
  if (!toc?.length && !extra) return "";
  return `<aside class="reading-aside">
    ${articleToc(toc, label)}
    ${toc.length ? `<details class="toc-mobile"><summary>${icon("chevron-down", "icon icon--xs")} ${escapeHtml(label)}</summary>${articleToc(toc, label)}</details>` : ""}
    ${extra}
  </aside>`;
}

function sourceNote(text, content) {
  if (!text) return "";
  const sources = toArray(text);
  return `<div class="source-note">${icon("file", "icon icon--sm")}<div><p class="eyebrow">Fonte</p>${sources
    .map((source) => `<p>${escapeHtml(source)}</p>`)
    .join("")}</div></div>`;
}

function renderFichaRows(item) {
  const rows = (item.ficha || []).filter((row) => row && row.rotulo);
  if (!rows.length) return "";
  return `<dl class="ficha-table">${rows
    .map(
      (row) =>
        `<div><dt>${escapeHtml(row.rotulo)}</dt><dd>${escapeHtml(String(row.valor ?? "—"))}</dd></div>`,
    )
    .join("")}</dl>`;
}

function renderAttributes(attributes = {}) {
  const entries = Object.entries(attributes);
  if (!entries.length) return "";
  return `<div class="attribute-grid">${entries
    .map(([label, value]) => {
      const score = Number(value) || 0;
      const width = Math.max(0, Math.min(100, (score / 7) * 100));
      const level = score <= 2 ? "low" : score <= 4 ? "mid" : "high";
      return `<div class="attribute attribute--${level}">
        <div class="attribute__head"><span>${escapeHtml(label)}</span><strong>${escapeHtml(String(value))}</strong></div>
        <div class="attribute__bar" aria-hidden="true"><span style="width:${width}%"></span></div>
      </div>`;
    })
    .join("")}</div>`;
}

function renderSpecialties(specialties = {}) {
  const entries = Object.entries(specialties).filter(([, value]) => Number(value) > 0);
  if (!entries.length) return "";
  return `<div class="skill-grid">${entries
    .map(
      ([label, value]) =>
        `<div class="skill"><span class="skill__name">${escapeHtml(label)}</span><span class="skill__value">${escapeHtml(String(value))}</span></div>`,
    )
    .join("")}</div>`;
}

function renderPerks(perks = []) {
  if (!perks.length) return "";
  return `<ul class="perk-list">${perks
    .map(
      (perk) => `<li class="perk">
        <div class="perk__head"><strong>${escapeHtml(perk.nome || "Perk")}</strong>${perk.custo !== undefined ? `<span>${escapeHtml(String(perk.custo))} XP</span>` : ""}</div>
        ${perk.efeito ? `<p>${escapeHtml(String(perk.efeito))}</p>` : ""}
      </li>`,
    )
    .join("")}</ul>`;
}

function renderEquipment(equipment = []) {
  if (!equipment.length) return "";
  return `<ul class="equipment-list">${equipment
    .map(
      (item) => `<li>
        <div class="equipment-list__name">${icon("shield", "icon icon--xs")} ${escapeHtml(item.nome || "Equipamento")}</div>
        ${item.detalhe ? `<div class="equipment-list__detail">${escapeHtml(item.detalhe)}</div>` : ""}
      </li>`,
    )
    .join("")}</ul>`;
}

function renderItemsList(items = []) {
  if (!items.length) return "";
  return `<ul class="item-list">${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function renderEntryGallery(ctx, gallery, title = "Registro visual") {
  if (!gallery?.length) return "";
  return `<section class="entry-gallery-section">
    <h2>${escapeHtml(title)}</h2>
    <div class="art-gallery art-gallery--compact">
      ${gallery
        .map((entry) => {
          const src = entry.src || entry.imagem;
          const caption = entry.legenda || entry.titulo || "";
          if (!src) return "";
          return `<figure class="art-card">
            <button class="art-card__button" type="button" data-lightbox-src="${ctx.url(src)}" data-lightbox-caption="${escapeHtml(caption)}" aria-label="Ampliar imagem: ${escapeHtml(caption || "registro visual")}">
              ${imageTag(ctx, src, entry.alt || caption, { variant: "card" })}
              <span class="art-card__zoom">${icon("search", "icon icon--sm")}</span>
            </button>
            ${caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""}
          </figure>`;
        })
        .join("")}
    </div>
  </section>`;
}

function renderArchiveCta(ctx) {
  return `<section class="container section archive-cta">
    <div class="archive-cta__panel">
      <div>
        <p class="eyebrow">${icon("archive", "icon icon--xs")} Fim da transmissão</p>
        <h2>O arquivo continua aberto.</h2>
        <p>As crônicas, fichas e dossiês são atualizados a cada sessão. Se você procura um nome, uma cidade ou uma criatura, use a busca do terminal.</p>
      </div>
      <div class="archive-cta__actions">
        <button class="btn btn--solid" type="button" data-open-search>${icon("search", "icon icon--sm")} Buscar no arquivo</button>
        <a class="btn btn--outline" href="${ctx.url("/arquivo/")}">Visitar o arquivo ${icon("arrow-right", "icon icon--sm")}</a>
      </div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------------

export function homePage(ctx, content) {
  const latest = content.cronicas[0];
  const activeTeam = content.personagens.filter((character) => character.status === "Ativo");
  const highlights = featuredWorld
    .map((slug) => content.maps.mundo.get(slug))
    .filter(Boolean);
  const sessions = content.sessoes.slice(0, 2);
  const docs = content.biblioteca.sort(sortByOrder);
  const featuredDoc = docs.find((doc) => doc.slug === "a-gaiola") || docs[0];
  const counts = {
    cronicas: content.cronicas.length,
    active: activeTeam.length,
    mundo: content.mundo.length,
    sessions: content.sessoes.length,
  };
  const heroImage = ctx.url("/assets/img/cenario/mapa.webp");
  const latestLink = latest ? ctx.url(latest.pagePath) : ctx.url("/cronicas/");
  const latestDate = latest ? formatDate(latest.data, "long") : "arquivo em construção";

  const body = `
  <section class="home-hero" style="--hero-image: url('${heroImage}')">
    <div class="home-hero__bg" aria-hidden="true"></div>
    <div class="home-hero__grid" aria-hidden="true"></div>
    <div class="container home-hero__inner">
      <div class="home-hero__copy">
        <p class="eyebrow home-hero__eyebrow"><span class="signal-dot" aria-hidden="true"></span> Arquivo de campanha // Vault 51</p>
        <h1 class="home-hero__title"><span>Crônicas</span><span class="home-hero__title-accent">do Wasteland</span></h1>
        <p class="home-hero__lead">O wasteland não guarda o que a gente esquece. Este é o arquivo das nossas sessões: as cidades que atravessamos, as criaturas que enfrentamos e as pessoas que ainda andam com a gente.</p>
        <div class="home-hero__actions">
          <a class="btn btn--solid" href="${latestLink}">${icon("book", "icon icon--sm")} Ler a última crônica</a>
          <a class="btn btn--outline" href="${ctx.url("/personagens/")}">Conhecer a equipe ${icon("arrow-right", "icon icon--sm")}</a>
        </div>
        <p class="home-hero__latest"><span>Último registro</span> ${escapeHtml(latestDate)}${latest ? ` <span aria-hidden="true">·</span> ${escapeHtml(latest.title)}` : ""}</p>
      </div>
      <aside class="hero-hud" aria-hidden="true">
        <div class="hero-hud__top"><span>LOCALIZAÇÃO</span><span class="hero-hud__online">SINAL ATIVO</span></div>
        <div class="hero-hud__reticle">
          <span class="hero-hud__ring hero-hud__ring--outer"></span>
          <span class="hero-hud__ring hero-hud__ring--inner"></span>
          <span class="hero-hud__cross"></span>
          <span class="hero-hud__dot"></span>
        </div>
        <dl class="hero-hud__data">
          <div><dt>SETOR</dt><dd>ROTA DO PEQUENO LAMPIÃO</dd></div>
          <div><dt>ÚLTIMO SINAL</dt><dd>${escapeHtml(latest?.local || "ARQUIVO 051")}</dd></div>
          <div><dt>RUÍDO</dt><dd>BAIXO <span class="hero-hud__bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></dd></div>
        </dl>
      </aside>
    </div>
    <div class="container stats-bar" aria-label="Resumo do arquivo">
      <div class="stat"><span class="stat__value">${counts.cronicas}</span><span class="stat__label">Crônicas</span><span class="stat__code">CRN</span></div>
      <div class="stat"><span class="stat__value">${counts.active}</span><span class="stat__label">Agentes ativos</span><span class="stat__code">AGT</span></div>
      <div class="stat"><span class="stat__value">${counts.mundo}</span><span class="stat__label">Dossiês no mundo</span><span class="stat__code">DSR</span></div>
      <div class="stat"><span class="stat__value">${counts.sessions}</span><span class="stat__label">Sessões registradas</span><span class="stat__code">SES</span></div>
    </div>
  </section>

  <section class="container section section--latest">
    ${sectionHeading("Transmissão mais recente", "Último capítulo", "A crônica mais recente do arquivo — revisada para leitura, longe das rolagens e do barulho da mesa.", { href: ctx.url("/cronicas/"), linkLabel: "Todas as crônicas" })}
    ${latest ? chapterCard(ctx, latest, { featured: true }) : `<div class="empty-state">Nenhuma crônica publicada ainda. Adicione o primeiro arquivo em <code>content/cronicas/</code>.</div>`}
    ${
      content.cronicas.length > 1
        ? `<div class="chapter-strip">${content.cronicas
            .slice(1, 3)
            .map((chapter) => chapterCard(ctx, chapter))
            .join("")}</div>`
        : ""
    }
  </section>

  ${
    featuredDoc
      ? `<section class="home-quote" style="--quote-image: url('${ctx.url(featuredDoc.image || "/assets/img/cenario/pequeno-lampiao.webp")}')">
      <div class="home-quote__bg" aria-hidden="true"></div>
      <div class="container home-quote__inner">
        <div class="home-quote__mark" aria-hidden="true">“</div>
        <blockquote>O paraíso não é a montanha. É a água que não queima a garganta.</blockquote>
        <cite>Júlia, diário do Pequeno Lampião</cite>
        <a class="text-link" href="${ctx.url(featuredDoc.pagePath)}">Ler o documento inteiro ${icon("arrow-right", "icon icon--xs")}</a>
      </div>
    </section>`
      : ""
  }

  <section class="container section">
    ${sectionHeading("Do outro lado da mesa", "A equipe", "Fichas, histórias e todas as cicatrizes que cabem numa ficha de personagem.", { href: ctx.url("/personagens/"), linkLabel: "Ver todas as fichas" })}
    <div class="agent-grid">${activeTeam.map((character) => characterCard(ctx, character)).join("")}</div>
  </section>

  <section class="container section section--world">
    ${sectionHeading("Coordenadas conhecidas", "O mundo ao redor", "Lugares, pessoas e ameaças que já cruzaram o caminho da campanha.", { href: ctx.url("/mundo/"), linkLabel: "Explorar o mundo" })}
    <div class="dossier-grid dossier-grid--three">${highlights.map((entry) => worldCard(ctx, entry)).join("")}</div>
  </section>

  <section class="container section section--archive">
    ${sectionHeading("Memória da mesa", "Do arquivo", "Sessões, documentos recuperados e tudo que não caberia numa única crônica.", { href: ctx.url("/arquivo/"), linkLabel: "Abrir o arquivo" })}
    <div class="archive-grid">
      <div class="archive-grid__sessions">
        ${sessions.map((session) => sessionCard(ctx, session, content)).join("")}
      </div>
      <div class="archive-grid__side">
        ${featuredDoc ? docCard(ctx, featuredDoc) : ""}
        <div class="terminal-card">
          <p class="eyebrow">${icon("terminal", "icon icon--xs")} Terminal // sistema</p>
          <h3>Regras da mesa</h3>
          <p>Consulte o resumo das regras caseiras, as atualizações em desenvolvimento e o livro completo em PDF.</p>
          <a class="text-link" href="${ctx.url("/sistema/")}">Abrir o sistema ${icon("arrow-right", "icon icon--xs")}</a>
        </div>
      </div>
    </div>
  </section>

  ${renderArchiveCta(ctx)}
  `;

  return layout(ctx, {
    title: "",
    description: site.description,
    section: "inicio",
    bodyClass: "page-home",
    pageId: "home",
    canonicalPath: "/",
    image: latest?.image || "/assets/img/cenario/mapa.webp",
    content: body,
  });
}

// ---------------------------------------------------------------------------
// Crônicas
// ---------------------------------------------------------------------------

export function chroniclesPage(ctx, content) {
  const chapters = content.cronicas;
  const latest = chapters[0];
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Arquivo // crônicas",
    title: "Crônicas",
    description: "Cada sessão vira um capítulo. Sem rolagens, sem conversa paralela: só o que ficou gravado na história.",
    meta: `<span>${icon("book", "icon icon--xs")} ${chapters.length} ${chapters.length === 1 ? "crônica publicada" : "crônicas publicadas"}</span><span>${icon("clock", "icon icon--xs")} leitura livre</span>`,
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Crônicas" },
    ],
  })}
  <section class="container section">
    ${
      latest
        ? `<div class="section-heading section-heading--compact"><div><p class="eyebrow">Leitura em destaque</p></div></div>
      ${chapterCard(ctx, latest, { featured: true })}
      ${
        chapters.length > 1
          ? `<div class="chapter-strip">${chapters
              .slice(1)
              .map((chapter) => chapterCard(ctx, chapter))
              .join("")}</div>`
          : ""
      }`
        : `<div class="empty-state">Ainda não há crônicas. Coloque um arquivo Markdown em <code>content/cronicas/</code> para começar.</div>`
    }
  </section>
  <section class="container section section--split">
    <div class="editorial-note">
      <p class="eyebrow">${icon("spark", "icon icon--xs")} Como este arquivo cresce</p>
      <h2>Uma sessão, um capítulo.</h2>
      <p>Depois de cada jogo, a transcrição é limpa e transformada em narrativa. A wiki guarda o capítulo para leitura, enquanto a transcrição bruta permanece no arquivo privado da mesa.</p>
      <a class="text-link" href="${ctx.url("/sistema/")}">Ver regras e sistema ${icon("arrow-right", "icon icon--xs")}</a>
    </div>
    <div class="editorial-note editorial-note--muted">
      <p class="eyebrow">Próximo registro</p>
      <p>A próxima sessão terá seu capítulo publicado aqui assim que a crônica for revisada.</p>
    </div>
  </section>`;

  return layout(ctx, {
    title: "Crônicas",
    description: "Todas as crônicas da campanha: cada sessão transformada em narrativa para ler e reler.",
    section: "cronicas",
    bodyClass: "page-cronicas",
    pageId: "cronicas",
    canonicalPath: "/cronicas/",
    image: latest?.image || "/assets/img/cenario/areinha.webp",
    content: body,
  });
}

export function chapterPage(ctx, content, chapter, { previous, next } = {}) {
  const dateLong = formatDate(chapter.data, "long");
  const dateShort = formatDate(chapter.data, "short");
  const cover = chapter.image
    ? imageTag(ctx, chapter.image, chapter.imageAlt, {
        variant: "full",
        loading: "eager",
        fetchPriority: "high",
        className: "chapter-hero__image",
      })
    : placeholderMedia(chapter.title, "book", "wide");
  const participants = participantChips(ctx, content, chapter.participantes);
  const prevNext = previous || next;
  const article = `
  <article class="chapter-page" data-chapter>
    <div class="reading-progress" aria-hidden="true"><span class="reading-progress__bar"></span></div>
    <header class="chapter-hero">
      <div class="chapter-hero__media">${cover}</div>
      <div class="chapter-hero__shade" aria-hidden="true"></div>
      <div class="container chapter-hero__inner">
        <nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li><a href="${ctx.url("/cronicas/")}">Crônicas</a></li><li aria-current="page">${escapeHtml(chapter.title)}</li></ol></nav>
        <div class="chapter-hero__copy">
          <p class="eyebrow">Crônica ${escapeHtml(chapterNumber(chapter))} <span aria-hidden="true">//</span> ${escapeHtml(dateLong)}</p>
          <h1>${escapeHtml(chapter.title)}</h1>
          ${chapter.subtitle ? `<p class="chapter-hero__subtitle">${escapeHtml(chapter.subtitle)}</p>` : ""}
          <div class="chapter-hero__meta">
            <span>${icon("clock", "icon icon--xs")} ${chapter.readMinutes} min de leitura</span>
            ${chapter.local ? `<span>${icon("pin", "icon icon--xs")} ${escapeHtml(chapter.local)}</span>` : ""}
            ${chapter.arco ? `<span>${icon("book", "icon icon--xs")} ${escapeHtml(chapter.arco)}</span>` : ""}
          </div>
        </div>
      </div>
    </header>

    <div class="container reading-grid">
      ${readingAside(
        chapter.toc,
        `<div class="aside-note">
          <p class="eyebrow">${icon("users", "icon icon--xs")} Nesta sessão</p>
          ${participants}
        </div>`,
        "Nesta crônica",
      )}
      <article class="chapter-article">
        <p class="chapter-lead">${escapeHtml(chapter.summary)}</p>
        ${chapter.aviso ? notice(escapeHtml(chapter.aviso), "warning", "Aviso de conteúdo") : ""}
        <div class="prose chapter-body">${chapter.html}</div>
        <div class="chapter-end" aria-hidden="true"><span>Fim do registro</span></div>
        <footer class="chapter-footer">
          ${sourceNote(chapter.fonte, content)}
          <div class="chapter-footer__tags">${tags(ctx, chapter.tags)}</div>
          <div class="chapter-actions">
            <button class="btn btn--tiny btn--outline" type="button" data-copy-link>${icon("link", "icon icon--xs")} Copiar link</button>
            <a class="btn btn--tiny btn--outline" href="${ctx.url("/cronicas/")}">${icon("arrow-left", "icon icon--xs")} Todas as crônicas</a>
          </div>
        </footer>
      </article>
    </div>

    ${
      prevNext
        ? `<nav class="container chapter-nav" aria-label="Outras crônicas">
            ${
              previous
                ? `<a class="chapter-nav__item" href="${ctx.url(previous.pagePath)}"><span class="eyebrow">${icon("arrow-left", "icon icon--xs")} Crônica anterior</span><strong>${escapeHtml(previous.title)}</strong></a>`
                : `<span></span>`
            }
            ${
              next
                ? `<a class="chapter-nav__item chapter-nav__item--next" href="${ctx.url(next.pagePath)}"><span class="eyebrow">Próxima crônica ${icon("arrow-right", "icon icon--xs")}</span><strong>${escapeHtml(next.title)}</strong></a>`
                : ""
            }
          </nav>`
        : ""
    }
  </article>`;

  return layout(ctx, {
    title: chapter.title,
    description: chapter.summary,
    section: "cronicas",
    bodyClass: "page-chapter",
    pageId: "cronica",
    canonicalPath: chapter.pagePath,
    image: chapter.image,
    content: article,
  });
}

// ---------------------------------------------------------------------------
// Equipe
// ---------------------------------------------------------------------------

export function charactersPage(ctx, content) {
  const active = content.personagens.filter((character) => character.status === "Ativo");
  const archived = content.personagens.filter((character) => character.status !== "Ativo");
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Equipe // fichas de agente",
    title: "A equipe",
    description: "Quem atravessa o wasteland com a gente — com atributos, perks e as cicatrizes que cada sessão deixou.",
    meta: `<span>${icon("users", "icon icon--xs")} ${active.length} ${active.length === 1 ? "agente ativo" : "agentes ativos"}</span>${archived.length ? `<span>${icon("archive", "icon icon--xs")} ${archived.length} ${archived.length === 1 ? "ficha de arquivo" : "fichas de arquivo"}</span>` : ""}`,
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Equipe" },
    ],
  })}
  <section class="container section">
    ${sectionHeading("Time principal", "Agentes ativos", "As fichas abaixo refletem a versão mais recente do livro de regras da campanha.", { href: ctx.url("/arquivos/rpg-fallout-v3.pdf"), linkLabel: "Abrir livro de regras" })}
    <div class="agent-grid">${active.map((character) => characterCard(ctx, character)).join("")}</div>
  </section>
  ${
    archived.length
      ? `<section class="container section section--archive-characters">
          ${sectionHeading("Fichas preservadas", "Do arquivo da mesa", "Personagens que fizeram parte de outras fases da campanha ou que não apareceram na sessão mais recente.", { href: ctx.url("/arquivo/"), linkLabel: "Ver o arquivo" })}
          <div class="agent-grid agent-grid--muted">${archived.map((character) => characterCard(ctx, character)).join("")}</div>
        </section>`
      : ""
  }
  <section class="container section">
    <div class="editorial-note">
      <p class="eyebrow">${icon("warning", "icon icon--xs")} Sobre as fichas</p>
      <h2>Os números mudam. A história fica.</h2>
      <p>Os dados foram extraídos do livro de regras <em>RPG - Fallout v3</em>. Se uma sessão mudou HP, radiação ou equipamento, atualize o arquivo Markdown correspondente em <code>content/personagens/</code>.</p>
    </div>
  </section>`;

  return layout(ctx, {
    title: "Equipe",
    description: "Fichas dos personagens da campanha, com atributos, especialidades, perks e equipamento.",
    section: "equipe",
    bodyClass: "page-equipe",
    pageId: "equipe",
    canonicalPath: "/personagens/",
    image: active[0]?.retrato,
    content: body,
  });
}

export function characterPage(ctx, content, character) {
  const image = character.retrato
    ? imageTag(ctx, character.retrato, character.retrato_alt || character.title, {
        variant: "full",
        loading: "eager",
        fetchPriority: "high",
        className: "sheet-portrait__img",
      })
    : placeholderMedia(character.title, "users", "portrait");
  const appearances = content.cronicas.filter((chapter) => chapter.participantes.includes(character.slug));
  const active = character.status === "Ativo";
  const body = `
  <article class="sheet-page">
    <header class="sheet-hero">
      <div class="container sheet-hero__inner">
        <div class="sheet-portrait">${image}</div>
        <div class="sheet-intro">
          <nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li><a href="${ctx.url("/personagens/")}">Equipe</a></li><li aria-current="page">${escapeHtml(character.title)}</li></ol></nav>
          <p class="eyebrow">Ficha de agente <span aria-hidden="true">//</span> ${active ? "em atividade" : "ficha de arquivo"}</p>
          <h1>${escapeHtml(character.title)}</h1>
          ${character.subtitle ? `<p class="sheet-intro__subtitle">${escapeHtml(character.subtitle)}</p>` : ""}
          <p class="sheet-intro__summary">${escapeHtml(character.summary)}</p>
          <div class="sheet-intro__meta">
            ${statusBadge(character.status)}
            ${character.player ? `<span>${icon("users", "icon icon--xs")} Jogador: ${escapeHtml(character.player)}</span>` : ""}
            ${character.role ? `<span>${icon("shield", "icon icon--xs")} ${escapeHtml(character.role)}</span>` : ""}
          </div>
        </div>
      </div>
    </header>

    <div class="container sheet-layout">
      <div class="sheet-main">
        ${
          Object.keys(character.atributos).length
            ? `<section class="sheet-section">
                <div class="sheet-section__head"><h2>Atributos</h2><span class="sheet-section__hint">escala 1–7</span></div>
                ${renderAttributes(character.atributos)}
              </section>`
            : ""
        }
        ${
          Object.keys(character.especialidades).length
            ? `<section class="sheet-section">
                <div class="sheet-section__head"><h2>Especialidades</h2><span class="sheet-section__hint">ranque das perícias</span></div>
                ${renderSpecialties(character.especialidades)}
              </section>`
            : ""
        }
        ${
          character.perks.length
            ? `<section class="sheet-section">
                <div class="sheet-section__head"><h2>Perks</h2><span class="sheet-section__hint">${character.perks.length} registradas</span></div>
                ${renderPerks(character.perks)}
              </section>`
            : ""
        }
        ${
          character.equipamento.length
            ? `<section class="sheet-section">
                <div class="sheet-section__head"><h2>Equipamento</h2><span class="sheet-section__hint">armas, armaduras e utilitários</span></div>
                ${renderEquipment(character.equipamento)}
              </section>`
            : ""
        }
        ${
          character.itens.length
            ? `<section class="sheet-section">
                <div class="sheet-section__head"><h2>Itens</h2><span class="sheet-section__hint">inventário da ficha</span></div>
                ${renderItemsList(character.itens)}
              </section>`
            : ""
        }
        <section class="sheet-section sheet-notes prose">
          ${character.html}
        </section>
      </div>

      <aside class="sheet-aside">
        <div class="panel">
          <p class="eyebrow">${icon("file", "icon icon--xs")} Dados da ficha</p>
          ${renderFichaRows(character)}
        </div>
        <div class="panel panel--quiet">
          <p class="eyebrow">${icon("book", "icon icon--xs")} Aparições</p>
          ${
            appearances.length
              ? `<ul class="simple-list">${appearances.map((chapter) => `<li><a href="${ctx.url(chapter.pagePath)}">${escapeHtml(chapter.title)}</a><span>${formatDate(chapter.data, "short")}</span></li>`).join("")}</ul>`
              : `<p>Nenhuma crônica publicada ainda.</p>`
          }
        </div>
        <div class="panel panel--quiet">
          <p class="eyebrow">${icon("file", "icon icon--xs")} Original</p>
          <p>Ficha extraída de <em>RPG - Fallout v3</em>${character.pagina_pdf ? `, p. ${escapeHtml(String(character.pagina_pdf))}` : ""}.</p>
          <a class="text-link" href="${ctx.url("/arquivos/rpg-fallout-v3.pdf")}#page=${escapeHtml(String(character.pagina_pdf || 1))}" target="_blank" rel="noopener noreferrer">Abrir PDF ${icon("external", "icon icon--xs")}</a>
          <div class="sheet-aside__tags">${tags(ctx, character.tags)}</div>
        </div>
      </aside>
    </div>
  </article>`;

  return layout(ctx, {
    title: character.title,
    description: character.summary,
    section: "equipe",
    bodyClass: "page-personagem",
    pageId: "personagem",
    canonicalPath: character.pagePath,
    image: character.retrato,
    content: body,
  });
}

// ---------------------------------------------------------------------------
// Mundo
// ---------------------------------------------------------------------------

export function worldPage(ctx, content) {
  const entries = content.mundo;
  const counts = Object.fromEntries(
    worldTypeOrder.map((type) => [type, entries.filter((entry) => entry.tipo === type).length]),
  );
  const filters = [
    `<button class="filter-chip is-active" type="button" data-filter="all" aria-pressed="true">Todos <span>${entries.length}</span></button>`,
    ...worldTypeOrder
      .filter((type) => counts[type] > 0)
      .map(
        (type) =>
          `<button class="filter-chip" type="button" data-filter="${escapeHtml(type)}" aria-pressed="false">${icon(worldTypes[type].icon, "icon icon--xs")} ${escapeHtml(worldTypes[type].plural)} <span>${counts[type]}</span></button>`,
      ),
  ].join("");

  const body = `
  <header class="world-intro" style="--world-image: url('${ctx.url("/assets/img/cenario/mapa.webp")}')">
    <div class="world-intro__bg" aria-hidden="true"></div>
    <div class="container world-intro__inner">
      ${`<nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li aria-current="page">Mundo</li></ol></nav>`}
      <p class="eyebrow">Enciclopédia // mundo conhecido</p>
      <h1>O mundo ao redor</h1>
      <p class="world-intro__lead">Tudo que a mesa já pisou, descobriu ou teve medo de encontrar. Um dossiê por lugar, pessoa, criatura e pergunta sem resposta.</p>
      <div class="world-intro__meta">
        <span>${icon("pin", "icon icon--xs")} ${counts.lugar} lugares</span>
        <span>${icon("users", "icon icon--xs")} ${counts.npc} NPCs</span>
        <span>${icon("skull", "icon icon--xs")} ${counts.ameaca} ameaças</span>
        <a href="${ctx.url("/galeria/")}">Abrir mapa e galeria ${icon("arrow-up-right", "icon icon--xs")}</a>
      </div>
    </div>
  </header>
  <section class="container section">
    <div class="filter-bar" role="group" aria-label="Filtrar dossiês por tipo">${filters}</div>
    <p class="filter-count" id="world-count" aria-live="polite">${entries.length} registros</p>
    <div class="dossier-grid" id="world-grid">
      ${entries.map((entry) => worldCard(ctx, entry)).join("")}
    </div>
    <div class="empty-state" id="world-empty" hidden>Nenhum registro deste tipo ainda. Que tal adicionar um?</div>
  </section>
  <section class="container section">
    <div class="editorial-note">
      <p class="eyebrow">${icon("spark", "icon icon--xs")} Nota do arquivista</p>
      <h2>Registros incompletos são bem-vindos.</h2>
      <p>Quando a mesa ainda não sabe algo, o dossiê diz isso com todas as letras. O arquivo é um mapa em construção, não uma enciclopédia fechada.</p>
    </div>
  </section>`;

  return layout(ctx, {
    title: "Mundo",
    description: "Dossiês de lugares, NPCs, ameaças, facções, artefatos e mistérios da campanha.",
    section: "mundo",
    bodyClass: "page-mundo",
    pageId: "mundo",
    canonicalPath: "/mundo/",
    image: "/assets/img/cenario/mapa.webp",
    content: body,
  });
}

export function worldEntryPage(ctx, content, entry) {
  const relatedMeta = typeMeta(entry.tipo);
  const image = entry.image
    ? imageTag(ctx, entry.image, entry.imageAlt || entry.title, {
        variant: "full",
        loading: "eager",
        fetchPriority: "high",
        className: "dossier-hero__img",
      })
    : "";
  const related = content.mundo
    .filter((item) => item.slug !== entry.slug)
    .map((item) => {
      const shared = item.tags.filter((tag) => entry.tags.includes(tag)).length;
      const sameType = item.tipo === entry.tipo ? 2 : 0;
      const sameLocal = item.local && entry.local && item.local === entry.local ? 1 : 0;
      return { item, score: shared * 3 + sameType + sameLocal };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ item }) => item);

  const body = `
  <article class="dossier-page">
    <header class="dossier-hero ${image ? "" : "dossier-hero--no-image"}">
      <div class="container dossier-hero__grid">
        <div class="dossier-hero__copy">
          <nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li><a href="${ctx.url("/mundo/")}">Mundo</a></li><li><a href="${ctx.url(`/mundo/?tipo=${entry.tipo}`)}">${escapeHtml(relatedMeta.plural)}</a></li><li aria-current="page">${escapeHtml(entry.title)}</li></ol></nav>
          <div class="dossier-hero__badges">${typeBadge(entry.tipo, entry.kindLabel)}</div>
          <h1>${escapeHtml(entry.title)}</h1>
          ${entry.subtitle ? `<p class="dossier-hero__subtitle">${escapeHtml(entry.subtitle)}</p>` : ""}
          <p class="dossier-hero__summary">${escapeHtml(entry.summary)}</p>
          <div class="dossier-hero__tags">${tags(ctx, entry.tags)}</div>
        </div>
        ${
          image
            ? `<figure class="dossier-hero__figure">${image}${entry.imageAlt ? `<figcaption>${escapeHtml(entry.imageAlt)}</figcaption>` : ""}</figure>`
            : ""
        }
      </div>
    </header>

    <div class="container dossier-layout">
      <div class="dossier-main">
        ${entry.aviso ? notice(escapeHtml(entry.aviso), "warning", "Aviso de conteúdo") : ""}
        <div class="prose dossier-body">${entry.html}</div>
        ${renderEntryGallery(ctx, entry.galeria)}
      </div>
      <aside class="dossier-aside">
        ${
          entry.ficha?.length
            ? `<div class="panel"><p class="eyebrow">${icon("file", "icon icon--xs")} Ficha do registro</p>${renderFichaRows(entry)}</div>`
            : ""
        }
        ${
          entry.fonte
            ? `<div class="panel panel--quiet">${sourceNote(entry.fonte, content)}</div>`
            : ""
        }
        <div class="panel panel--quiet">
          <p class="eyebrow">${icon("book", "icon icon--xs")} Navegar por tipo</p>
          <a class="text-link" href="${ctx.url(`/mundo/?tipo=${entry.tipo}`)}">Todos os registros em ${escapeHtml(relatedMeta.plural)} ${icon("arrow-right", "icon icon--xs")}</a>
        </div>
      </aside>
    </div>

    ${
      related.length
        ? `<section class="container section related-section">
            ${sectionHeading("Conexões", "Continue explorando", "Outros registros que cruzaram o caminho deste.")}
            <div class="dossier-grid dossier-grid--three">${related.map((item) => worldCard(ctx, item)).join("")}</div>
          </section>`
        : ""
    }
  </article>`;

  return layout(ctx, {
    title: entry.title,
    description: entry.summary,
    section: "mundo",
    bodyClass: "page-dossie",
    pageId: "dossie",
    canonicalPath: entry.pagePath,
    image: entry.image,
    content: body,
  });
}

// ---------------------------------------------------------------------------
// Sistema
// ---------------------------------------------------------------------------

export function systemIndexPage(ctx, content) {
  const pages = content.sistema.sort(sortByOrder);
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Sistema // regras da mesa",
    title: "Sistema",
    description: "O sistema caseiro da campanha, resumido para consulta rápida. O livro completo continua sendo a fonte de verdade.",
    meta: `<span>${icon("book", "icon icon--xs")} ${pages.length} ${pages.length === 1 ? "guia de consulta" : "guias de consulta"}</span><span>${icon("file", "icon icon--xs")} livro de regras em PDF</span>`,
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Sistema" },
    ],
  })}
  <section class="container section">
    <div class="system-grid">
      ${pages.map((page, index) => systemCard(ctx, page, index)).join("")}
      <article class="system-card system-card--download card">
        <div class="system-card__index">${icon("download", "icon")}<span>PDF</span></div>
        <p class="eyebrow">Livro de regras</p>
        <h3>RPG - Fallout v3</h3>
        <p>O documento original da campanha, com todas as tabelas de armas, perks, equipamentos e condições.</p>
        <a class="btn btn--solid btn--tiny" href="${ctx.url("/arquivos/rpg-fallout-v3.pdf")}" target="_blank" rel="noopener noreferrer">${icon("download", "icon icon--sm")} Abrir PDF</a>
      </article>
    </div>
  </section>
  <section class="container section">
    <div class="editorial-note">
      <p class="eyebrow">${icon("warning", "icon icon--xs")} Versão da mesa</p>
      <h2>Regras vivas.</h2>
      <p>O sistema é ajustado entre sessões. Alguns textos abaixo são resumos de decisões em andamento; quando houver uma versão fechada, a página será atualizada.</p>
      <a class="text-link" href="${ctx.url("/cronicas/")}">Ver como as regras aparecem nas crônicas ${icon("arrow-right", "icon icon--xs")}</a>
    </div>
  </section>`;

  return layout(ctx, {
    title: "Sistema",
    description: "Sistema caseiro de RPG no universo Fallout: regras de bolso, perícias, radiação, sorte, combate e transmutação animal.",
    section: "sistema",
    bodyClass: "page-sistema",
    pageId: "sistema",
    canonicalPath: "/sistema/",
    image: "/assets/img/acervo/camara-de-transmutacao.webp",
    content: body,
  });
}

export function systemPage(ctx, content, page) {
  const body = `
  <article class="rule-page">
    <header class="article-head">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li><a href="${ctx.url("/sistema/")}">Sistema</a></li><li aria-current="page">${escapeHtml(page.title)}</li></ol></nav>
        <p class="eyebrow">${escapeHtml(page.categoria || "Sistema // regras da mesa")}</p>
        <h1>${escapeHtml(page.title)}</h1>
        ${page.subtitle ? `<p class="article-head__subtitle">${escapeHtml(page.subtitle)}</p>` : ""}
        <p class="article-head__lead">${escapeHtml(page.summary)}</p>
        <div class="article-head__meta"><span>${icon("clock", "icon icon--xs")} ${page.readMinutes} min de leitura</span>${page.atualizado ? `<span>${icon("calendar", "icon icon--xs")} atualizado em ${formatDate(page.atualizado, "short")}</span>` : ""}</div>
      </div>
    </header>
    <div class="container reading-grid">
      ${readingAside(page.toc, "", "Nesta página")}
      <article class="rule-article">
        ${page.aviso ? notice(escapeHtml(page.aviso), "warning", "Regra em desenvolvimento") : ""}
        <div class="prose">${page.html}</div>
        <footer class="chapter-footer">
          ${page.fonte ? sourceNote(page.fonte, content) : ""}
          <div class="chapter-actions">
            <a class="btn btn--tiny btn--outline" href="${ctx.url("/sistema/")}">${icon("arrow-left", "icon icon--xs")} Voltar ao sistema</a>
            <a class="btn btn--tiny btn--outline" href="${ctx.url("/arquivos/rpg-fallout-v3.pdf")}" target="_blank" rel="noopener noreferrer">${icon("file", "icon icon--xs")} Abrir livro completo</a>
          </div>
        </footer>
      </article>
    </div>
  </article>`;

  return layout(ctx, {
    title: page.title,
    description: page.summary,
    section: "sistema",
    bodyClass: "page-regra",
    pageId: "regra",
    canonicalPath: page.pagePath,
    image: page.image,
    content: body,
  });
}

// ---------------------------------------------------------------------------
// Arquivo, biblioteca e sessões
// ---------------------------------------------------------------------------

export function archivePage(ctx, content) {
  const docs = content.biblioteca.slice().sort(sortByOrder);
  const sessions = content.sessoes;
  const featuredDoc = docs.find((doc) => doc.slug === "a-gaiola") || docs[0];
  const galleryPreview = [
    "/assets/img/ameacas/coiotes-do-deserto.webp",
    "/assets/img/cenario/pequeno-lampiao.webp",
    "/assets/img/npcs/fumaca.webp",
    "/assets/img/ameacas/golem-de-vinhas.webp",
  ];
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Arquivo // memória da mesa",
    title: "Arquivo",
    description: "As sessões que geraram as crônicas, os documentos recuperados pelo caminho e o acervo visual da campanha.",
    meta: `<span>${icon("radio", "icon icon--xs")} ${sessions.length} ${sessions.length === 1 ? "sessão registrada" : "sessões registradas"}</span><span>${icon("file", "icon icon--xs")} ${docs.length} ${docs.length === 1 ? "documento" : "documentos"}</span>`,
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Arquivo" },
    ],
  })}

  <section class="container section">
    ${sectionHeading("Mesa // registros", "Sessões", "O registro de cada encontro: quem jogou, quando foi e qual capítulo nasceu dali.", { href: ctx.url("/sessoes/"), linkLabel: "Índice de sessões" })}
    <div class="session-list">${sessions.map((session) => sessionCard(ctx, session, content)).join("")}</div>
  </section>

  <section class="container section">
    ${sectionHeading("Papel e tinta", "Biblioteca", "Diários, cartas e poemas encontrados pelo wasteland — a história contada por quem estava lá.", { href: ctx.url("/biblioteca/"), linkLabel: "Abrir biblioteca" })}
    <div class="doc-grid">${docs.map((doc) => docCard(ctx, doc)).join("")}</div>
  </section>

  <section class="container section">
    <div class="notice notice--info" role="note">
      ${icon("file", "icon")}
      <div>
        <strong>Transcrições brutas</strong>
        <p>As transcrições literais das sessões contêm nomes pessoais, conversa paralela e assuntos privados da mesa. Por isso, elas ficam no arquivo privado e não são publicadas nesta wiki. O site guarda as crônicas editadas, os documentos e os dossiês.</p>
      </div>
    </div>
  </section>

  <section class="container section">
    ${sectionHeading("Imagem e memória", "Galeria visual", "Retratos, cenários, criaturas e artes de referência que acompanham a campanha.", { href: ctx.url("/galeria/"), linkLabel: "Abrir galeria completa" })}
    <div class="gallery-preview">
      ${galleryPreview
        .map(
          (src) =>
            `<a class="gallery-preview__item" href="${ctx.url("/galeria/")}">${imageTag(ctx, src, "", { variant: "card" })}</a>`,
        )
        .join("")}
    </div>
  </section>

  ${
    featuredDoc
      ? `<section class="container section">
          ${sectionHeading("Para começar pelo começo", "Um documento para ler hoje", "Se é a primeira vez por aqui, esta é uma boa porta de entrada.")}
          <div class="doc-feature">${docCard(ctx, featuredDoc)}</div>
        </section>`
      : ""
  }

  <section class="container section section--archive-download">
    <div class="download-panel">
      <div class="download-panel__icon">${icon("file", "icon")}</div>
      <div>
        <p class="eyebrow">Livro de regras // fonte de verdade</p>
        <h2>RPG - Fallout v3</h2>
        <p>O sistema caseiro completo, em PDF: atributos, perícias, condições, armas, equipamentos e perks.</p>
      </div>
      <a class="btn btn--solid" href="${ctx.url("/arquivos/rpg-fallout-v3.pdf")}" target="_blank" rel="noopener noreferrer">${icon("download", "icon icon--sm")} Abrir PDF</a>
    </div>
  </section>`;

  return layout(ctx, {
    title: "Arquivo",
    description: "Sessões, documentos, galeria e livro de regras da campanha.",
    section: "arquivo",
    bodyClass: "page-arquivo",
    pageId: "arquivo",
    canonicalPath: "/arquivo/",
    image: "/assets/img/cenario/pequeno-lampiao.webp",
    content: body,
  });
}

export function sessionsIndexPage(ctx, content) {
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Arquivo // sessões",
    title: "Sessões",
    description: "Cada encontro da mesa, com sua crônica correspondente.",
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Arquivo", href: "/arquivo/" },
      { label: "Sessões" },
    ],
  })}
  <section class="container section">
    <div class="session-list">${content.sessoes.map((session) => sessionCard(ctx, session, content)).join("")}</div>
  </section>`;

  return layout(ctx, {
    title: "Sessões",
    description: "Registro das sessões da campanha e links para as crônicas.",
    section: "arquivo",
    bodyClass: "page-arquivo",
    pageId: "sessoes",
    canonicalPath: "/sessoes/",
    content: body,
  });
}

export function sessionPage(ctx, content, session) {
  const chapter = session.cronica ? content.maps.cronicas.get(session.cronica) : null;
  const participants = participantChips(ctx, content, session.participantes);
  const body = `
  <article class="session-page">
    <header class="article-head article-head--session">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li><a href="${ctx.url("/arquivo/")}">Arquivo</a></li><li><a href="${ctx.url("/sessoes/")}">Sessões</a></li><li aria-current="page">${escapeHtml(session.title)}</li></ol></nav>
        <p class="eyebrow">${icon("radio", "icon icon--xs")} Registro de sessão <span aria-hidden="true">//</span> ${escapeHtml(formatDate(session.data, "short"))}</p>
        <h1>${escapeHtml(session.title)}</h1>
        <p class="article-head__lead">${escapeHtml(session.summary)}</p>
        <div class="article-head__meta">
          <span>${icon("calendar", "icon icon--xs")} ${escapeHtml(formatDate(session.data, "long"))}</span>
          ${chapter ? `<span>${icon("book", "icon icon--xs")} ${escapeHtml(chapter.title)}</span>` : ""}
        </div>
      </div>
    </header>
    <div class="container session-layout">
      <div class="session-main">
        ${session.image ? `<figure class="session-cover">${imageTag(ctx, session.image, session.imageAlt || session.title, { variant: "full" })}</figure>` : ""}
        <div class="prose">${session.html}</div>
        ${chapter ? `<div class="session-chapter">${chapterCard(ctx, chapter)}</div>` : ""}
      </div>
      <aside class="session-aside">
        <div class="panel">
          <p class="eyebrow">${icon("users", "icon icon--xs")} Presentes</p>
          ${participants}
        </div>
        <div class="panel panel--quiet">
          <p class="eyebrow">${icon("file", "icon icon--xxs")} Sobre a transcrição</p>
          <p>O registro literal da mesa não é publicado: ele contém conversa paralela e nomes pessoais. A crônica ao lado é a versão editada para leitura.</p>
        </div>
        <div class="panel panel--quiet">${tags(ctx, session.tags)}</div>
      </aside>
    </div>
  </article>`;

  return layout(ctx, {
    title: session.title,
    description: session.summary,
    section: "arquivo",
    bodyClass: "page-sessao",
    pageId: "sessao",
    canonicalPath: session.pagePath,
    image: session.image,
    content: body,
  });
}

export function libraryIndexPage(ctx, content) {
  const docs = content.biblioteca.slice().sort(sortByOrder);
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Arquivo // biblioteca",
    title: "Biblioteca",
    description: "Documentos recuperados no wasteland: diários, poemas e registros deixados por quem veio antes.",
    meta: `<span>${icon("file", "icon icon--xs")} ${docs.length} ${docs.length === 1 ? "documento" : "documentos"}</span>`,
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Arquivo", href: "/arquivo/" },
      { label: "Biblioteca" },
    ],
  })}
  <section class="container section">
    <div class="doc-grid">${docs.map((doc) => docCard(ctx, doc)).join("")}</div>
  </section>`;

  return layout(ctx, {
    title: "Biblioteca",
    description: "Documentos e diários encontrados durante a campanha.",
    section: "arquivo",
    bodyClass: "page-biblioteca",
    pageId: "biblioteca",
    canonicalPath: "/biblioteca/",
    content: body,
  });
}

export function libraryPage(ctx, content, doc) {
  const body = `
  <article class="library-page">
    <header class="article-head library-head">
      <div class="container">
        <nav class="breadcrumbs" aria-label="Trilha de navegação"><ol><li><a href="${ctx.url("/")}">Início</a></li><li><a href="${ctx.url("/arquivo/")}">Arquivo</a></li><li><a href="${ctx.url("/biblioteca/")}">Biblioteca</a></li><li aria-current="page">${escapeHtml(doc.title)}</li></ol></nav>
        <p class="eyebrow">${icon("file", "icon icon--xs")} Documento <span aria-hidden="true">//</span> ${escapeHtml(doc.docType || "arquivo")}</p>
        <h1>${escapeHtml(doc.title)}</h1>
        ${doc.subtitle ? `<p class="article-head__subtitle">${escapeHtml(doc.subtitle)}</p>` : ""}
        <p class="article-head__lead">${escapeHtml(doc.summary)}</p>
        <div class="article-head__meta">
          <span>${icon("clock", "icon icon--xs")} ${doc.readMinutes} min de leitura</span>
          ${doc.data ? `<span>${icon("calendar", "icon icon--xs")} ${escapeHtml(formatDate(doc.data, "long"))}</span>` : ""}
        </div>
      </div>
    </header>
    <div class="container library-container">
      ${doc.aviso ? notice(escapeHtml(doc.aviso), "warning", "Aviso de conteúdo") : ""}
      <div class="paper-sheet">
        <div class="paper-sheet__header" aria-hidden="true"><span>ARQUIVO 051</span><span>${escapeHtml(doc.docType || "DOCUMENTO")}</span></div>
        <div class="prose document-body">${doc.html}</div>
        <div class="paper-sheet__footer" aria-hidden="true"><span>${escapeHtml(formatDate(doc.data, "iso") || "DATA NÃO REGISTRADA")}</span><span>// FIM DO DOCUMENTO //</span></div>
      </div>
      <div class="library-footer">
        ${doc.fonte ? sourceNote(doc.fonte, content) : ""}
        <div class="chapter-actions">
          <button class="btn btn--tiny btn--outline" type="button" data-copy-link>${icon("link", "icon icon--xs")} Copiar link</button>
          <a class="btn btn--tiny btn--outline" href="${ctx.url("/biblioteca/")}">${icon("arrow-left", "icon icon--xs")} Voltar à biblioteca</a>
        </div>
      </div>
    </div>
  </article>`;

  return layout(ctx, {
    title: doc.title,
    description: doc.summary,
    section: "arquivo",
    bodyClass: "page-documento",
    pageId: "documento",
    canonicalPath: doc.pagePath,
    image: doc.image,
    content: body,
  });
}

// ---------------------------------------------------------------------------
// Galeria
// ---------------------------------------------------------------------------

export function galleryPage(ctx, groups) {
  const body = `
  ${pageIntro(ctx, {
    eyebrow: "Arquivo // acervo visual",
    title: "Galeria",
    description: "Tudo que a mesa transformou em imagem: retratos, criaturas, ruínas, máquinas e outros fragmentos do wasteland.",
    meta: `<span>${icon("map", "icon icon--xs")} ${groups.reduce((sum, group) => sum + group.images.length, 0)} imagens</span><span>Clique para ampliar</span>`,
    breadcrumbs: [
      { label: "Início", href: "/" },
      { label: "Arquivo", href: "/arquivo/" },
      { label: "Galeria" },
    ],
  })}
  <div class="container section gallery-sections">
    ${groups
      .map(
        (group) => `<section class="gallery-section">
          <div class="section-heading section-heading--compact">
            <div><p class="eyebrow">${escapeHtml(group.eyebrow || "Acervo")}</p><h2>${escapeHtml(group.title)} <span class="gallery-section__count">${group.images.length}</span></h2></div>
            ${group.href ? `<a class="text-link" href="${ctx.url(group.href)}">${escapeHtml(group.linkLabel || "Ver seção")} ${icon("arrow-right", "icon icon--xs")}</a>` : ""}
          </div>
          <div class="art-gallery">
            ${group.images
              .map(
                (image) => `<figure class="art-card">
                  <button class="art-card__button" type="button" data-lightbox-src="${ctx.url(image.src)}" data-lightbox-caption="${escapeHtml(image.caption || image.title)}" aria-label="Ampliar imagem: ${escapeHtml(image.title)}">
                    ${imageTag(ctx, image.src, image.title, { variant: "card" })}
                    <span class="art-card__zoom">${icon("search", "icon icon--sm")}</span>
                  </button>
                  <figcaption>
                    ${image.href ? `<a href="${ctx.url(image.href)}">${escapeHtml(image.title)}</a>` : `<span>${escapeHtml(image.title)}</span>`}
                    ${image.caption ? `<small>${escapeHtml(image.caption)}</small>` : ""}
                  </figcaption>
                </figure>`,
              )
              .join("")}
          </div>
        </section>`,
      )
      .join("")}
  </div>`;

  return layout(ctx, {
    title: "Galeria",
    description: "Acervo visual da campanha: personagens, NPCs, criaturas, cenários e artes de referência.",
    section: "arquivo",
    bodyClass: "page-galeria",
    pageId: "galeria",
    canonicalPath: "/galeria/",
    image: groups[0]?.images[0]?.src,
    content: body,
  });
}

// ---------------------------------------------------------------------------
// 404
// ---------------------------------------------------------------------------

export function notFoundPage(ctx) {
  const body = `
  <section class="not-found">
    <div class="container not-found__inner">
      <p class="eyebrow">Erro 404 // registro não encontrado</p>
      <div class="not-found__code" aria-hidden="true">404</div>
      <h1>O wasteland engoliu esta página.</h1>
      <p>O endereço pode ter mudado, ou o registro nunca existiu. Volte ao terminal e tente outro caminho.</p>
      <div class="not-found__actions">
        <a class="btn btn--solid" href="${ctx.url("/")}">${icon("home", "icon icon--sm")} Voltar ao início</a>
        <button class="btn btn--outline" type="button" data-open-search>${icon("search", "icon icon--sm")} Buscar no arquivo</button>
      </div>
    </div>
  </section>`;

  return layout(ctx, {
    title: "Página não encontrada",
    description: "Registro não encontrado no arquivo.",
    section: "",
    bodyClass: "page-404",
    pageId: "404",
    noIndex: true,
    content: body,
  });
}
