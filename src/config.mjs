export const site = {
  name: "Crônicas do Wasteland",
  shortName: "Crônicas",
  tagline: "Arquivo de campanha · Vault 51",
  description:
    "Wiki da nossa campanha de RPG no universo Fallout: crônicas das sessões, fichas da equipe, lugares, NPCs, ameaças e o sistema caseiro da mesa.",
  nav: [
    { id: "inicio", label: "Início", href: "/" },
    { id: "cronicas", label: "Crônicas", href: "/cronicas/" },
    { id: "equipe", label: "Equipe", href: "/personagens/" },
    { id: "mundo", label: "Mundo", href: "/mundo/" },
    { id: "sistema", label: "Sistema", href: "/sistema/" },
    { id: "arquivo", label: "Arquivo", href: "/arquivo/" },
  ],
  social: {
    // Preencha com a URL do repositório depois de publicar no GitHub.
    repository: "",
  },
};

export const worldTypes = {
  lugar: {
    label: "Lugar",
    plural: "Lugares",
    icon: "pin",
    description: "Cenários, abrigos e ruínas que a campanha já atravessou.",
  },
  npc: {
    label: "NPC",
    plural: "Aliados & NPCs",
    icon: "users",
    description: "Gente que caminha com a equipe, negocia com ela — ou a espera em algum lugar.",
  },
  ameaca: {
    label: "Ameaça",
    plural: "Ameaças",
    icon: "skull",
    description: "Criaturas, saqueadores e tudo o que ainda pode matar alguém no wasteland.",
  },
  faccao: {
    label: "Facção",
    plural: "Facções",
    icon: "flag",
    description: "Aqueles que têm projetos próprios para o mundo — e raramente perguntam antes.",
  },
  artefato: {
    label: "Artefato",
    plural: "Artefatos",
    icon: "cube",
    description: "Máquinas, relíquias e dispositivos que mudam o que é possível fazer.",
  },
  misterio: {
    label: "Mistério",
    plural: "Mistérios em aberto",
    icon: "eye",
    description: "Perguntas que a mesa ainda não respondeu.",
  },
};

export const worldTypeOrder = ["lugar", "npc", "ameaca", "faccao", "artefato", "misterio"];

// Imagens que vivem em /acervo e servem de ilustração para dossiês.
export const galleryTitles = {
  "acervo/baralho-vintage.webp": {
    titulo: "Baralho pornô vintage",
    legenda: "Carta na manga de uma certa coleção particular. Também aparece no inventário de Graça White.",
    href: "/personagens/graca-white/",
  },
  "acervo/aeronave.webp": {
    titulo: "Aeronave do wasteland",
    legenda: "Arte de referência. Ainda sem localização ou autoria confirmada no arquivo da mesa.",
  },
  "acervo/posto-de-estrada.webp": {
    titulo: "Posto de estrada",
    legenda: "Névoa, carros parados e um letreiro apagado. Referência visual para as rotas do deserto.",
  },
  "acervo/camara-de-transmutacao.webp": {
    titulo: "Câmara de transmutação",
    legenda: "Equipamento recuperado de uma Vault e remontado no caminhão de Fumaça.",
    href: "/mundo/camara-de-transmutacao/",
  },
  "acervo/camara-de-transmutacao-2.webp": {
    titulo: "Câmara de transmutação · detalhe",
    legenda: "Segunda referência visual da máquina que transforma pessoas em animais.",
    href: "/mundo/camara-de-transmutacao/",
  },
  "acervo/power-armor.webp": {
    titulo: "Power Armor",
    legenda: "Armadura pesada associada à Irmandade do Aço.",
    href: "/mundo/irmandade-do-aco/",
  },
  "acervo/missil.webp": {
    titulo: "Poder de fogo da Irmandade",
    legenda: "Tecnologia pré-guerra e disciplina militar. A Irmandade não costuma negociar de igual para igual.",
    href: "/mundo/irmandade-do-aco/",
  },
  "acervo/vertibird.webp": {
    titulo: "Vertibird",
    legenda: "Aeronave de ataque usada pela Irmandade do Aço.",
    href: "/mundo/irmandade-do-aco/",
  },
};

export const featuredWorld = ["areinha", "fumaca", "coiotes-do-deserto"];
