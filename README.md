# Crônicas do Wasteland

Wiki estática da nossa campanha de RPG no universo Fallout. O site reúne as crônicas das sessões, as fichas da equipe, os dossiês de lugares, NPCs, ameaças, facções e artefatos, o sistema caseiro da mesa e o arquivo de documentos recuperados.

Foi feito para ser **fácil de manter**: todo o conteúdo vive em arquivos Markdown dentro de `content/`. Não há banco de dados, painel administrativo nem servidor próprio. Você edita um arquivo, faz commit e o GitHub Actions gera e publica o site no GitHub Pages.

> **Aviso:** o GitHub Pages é público. Qualquer pessoa com o endereço pode ler o site. Não publique dados pessoais, conversa de mesa ou material que o grupo não queira tornar público. As transcrições literais das sessões **não** são incluídas por padrão.

## Prévia

![Página inicial](docs/previa-home.webp)

![Página de uma crônica](docs/previa-cronica.webp)

Mais capturas em [`docs/`](docs/): ficha de personagem, busca e versão móvel.

---

## O que já está no arquivo

- **Crônicas:** 1 capítulo publicado — *As Cruzes de Areinha*, a sessão de 15/12/2026.
- **Equipe:** 5 fichas — Bran Kangee, Alfredo Black, Heitor Brown, Fuen e Graça White.
- **Mundo:** 47 dossiês — 9 lugares, 17 NPCs, 12 ameaças, 3 facções, 2 artefatos e 4 mistérios em aberto.
- **Sistema:** 2 páginas — *Regras de bolso* e *Transmutação animal* (marcada como regra em desenvolvimento).
- **Arquivo:** 1 sessão registrada, 3 documentos (*Diário da Expedição*, *A Gaiola* e *Poemas do Xamã*), 54 imagens na galeria e o livro de regras em PDF.
- **Busca:** índice estático com 59 registros, sem servidor e sem banco de dados.

Todo o material original foi preservado em `..` (a pasta `RPG/`). As imagens foram otimizadas para WebP para deixar o repositório e o carregamento mais leves.

---

## Ver o site localmente

Requisitos: **Node.js 20 ou superior** e **pnpm 11**. O repositório já inclui o `pnpm-lock.yaml`.

```bash
cd Website
pnpm install
pnpm dev
```

O terminal imprime o endereço local, normalmente `http://127.0.0.1:4173/`. O servidor observa as pastas `content/`, `src/` e `public/` e reconstrói o site quando você salva uma alteração.

Outros comandos:

```bash
pnpm build   # gera o site em dist/
pnpm check   # confere links internos, âncoras e imagens referenciadas
```

Se você ainda não tem pnpm:

```bash
corepack enable
# ou: npm install -g pnpm
```

O site **não** precisa de servidor em produção: o resultado do build são arquivos estáticos.

---

## Publicar no GitHub Pages

A pasta `Website/` foi pensada para ser a raiz de um repositório próprio. O fluxo abaixo publica em `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

1. Crie um repositório no GitHub (por exemplo, `cronicas-do-wasteland`). Em contas gratuitas, o repositório precisa ser público para usar o Pages.
2. Na pasta `Website/`, inicialize o Git e envie o conteúdo para o repositório:

   ```bash
   git init -b main
   git add .
   git commit -m "Publica a wiki da campanha"
   git remote add origin https://github.com/SEU-USUARIO/NOME-DO-REPO.git
   git push -u origin main
   ```

3. No GitHub, abra **Settings → Pages** e escolha **Source: GitHub Actions**. Não é necessário escolher uma branch.
4. O workflow já incluído em `.github/workflows/pages.yml` roda a cada push na branch `main`. Ele instala as dependências, executa `pnpm build`, valida com `pnpm check` e publica a pasta `dist/`.
5. Aguarde a ação terminar em **Actions**. O endereço publicado aparece no ambiente `github-pages` do job de deploy.

O workflow lê automaticamente o caminho base do projeto (`/NOME-DO-REPO`) e ajusta todos os links e imagens. Não é preciso editar nada para funcionar em um projeto de usuário (`usuario.github.io`) ou em um repositório comum.

Para usar um domínio próprio, configure-o em **Settings → Pages → Custom domain**. O workflow já usa a origem e o caminho base informados pelo GitHub Pages; em um domínio próprio, a origem passa a ser o endereço configurado.

### Se você já tiver um repositório com a pasta `RPG/`

O caminho mais simples é publicar apenas a pasta `Website/` como um repositório separado. Se preferir manter tudo junto, mova o conteúdo de `Website/` para a raiz do repositório ou ajuste o workflow para rodar com `working-directory: Website` e `path: Website/dist`. O README não cobre essa variação automaticamente.

---

## Como o conteúdo é organizado

Tudo fica em `content/`:

| Pasta | Para que serve | Onde aparece |
| --- | --- | --- |
| `content/cronicas/` | Capítulos narrativos das sessões. | Página inicial, seção **Crônicas**, busca. |
| `content/personagens/` | Fichas dos jogadores. | Seção **Equipe**, busca, fichas de sessão. |
| `content/mundo/` | Dossiês de lugares, NPCs, ameaças, facções, artefatos e mistérios. | Seção **Mundo**, busca, conexões. |
| `content/sistema/` | Guias e regras da mesa. | Seção **Sistema**, busca. |
| `content/biblioteca/` | Diários, poemas e documentos in-world. | **Arquivo → Biblioteca**, busca. |
| `content/sessoes/` | Fichas-resumo das sessões e links para as crônicas. | **Arquivo → Sessões**, busca. |

Os modelos prontos para copiar estão em `templates/`. O nome do arquivo (sem `.md`) vira o endereço da página. Use só letras minúsculas, números e hífens:

- `content/cronicas/a-casa-de-ferro.md` → `/cronicas/a-casa-de-ferro/`
- `content/mundo/nova-esperanca.md` → `/mundo/nova-esperanca/`
- `content/personagens/novo-agente.md` → `/personagens/novo-agente/`

### Campos que o site entende

Campos comuns aos conteúdos:

| Campo | Obrigatório? | Para que serve |
| --- | --- | --- |
| `titulo` | Sim | Nome exibido no site. |
| `subtitulo` | Não | Frase de apoio. |
| `resumo` | Recomendado | Texto curto usado nos cartões, na busca e no topo da página. |
| `imagem` / `imagem_alt` | Não | Capa e descrição da imagem. Use o caminho `/assets/img/...`. |
| `tags` | Não | Lista de palavras-chave. Aparece nas páginas. |
| `fonte` | Não | De onde veio o texto. Aparece no rodapé do conteúdo. |
| `ordem` | Não | Número para ordenar itens da mesma seção. |
| `draft` | Não | `true` esconde o arquivo completamente do site. |
| `aviso` | Não | Exibe um aviso de conteúdo na página. |

**Cuidado com YAML:** se o valor contiver dois-pontos seguidos de espaço (`:`), coloque tudo entre aspas. O mesmo vale para valores que comecem com `#`, `[`, `{` ou `*`. O build avisa com o nome do arquivo se o frontmatter estiver inválido.

### Crônicas

Copie `templates/cronica.md` para `content/cronicas/nome-da-cronica.md` e edite.

| Campo | Para que serve |
| --- | --- |
| `numero` | Número de exibição da crônica (ex.: `2` vira "Crônica 002"). |
| `data` | Data da sessão no formato `AAAA-MM-DD`. Ordena a leitura e calcula anterior/próxima. |
| `arco` | Nome do arco ou temporada. |
| `local` | Onde a sessão aconteceu. |
| `participantes` | Lista de slugs de personagens (ex.: `heitor-brown`). Vira links com retrato. |
| `fonte` | Nota de origem exibida no fim. |
| `destaque` | Pode marcar uma crônica, mas a página inicial usa sempre a mais recente. |

O corpo em Markdown é a crônica em si. Use `##` para cenas e `###` para subcenas: o site gera o sumário lateral automaticamente. `**negrito**`, `*itálico*`, citações com `>`, tabelas e links funcionam normalmente.

Links internos no corpo devem começar com `/` e sem o nome do repositório:

```md
[Veja o dossiê da Câmara](/mundo/camara-de-transmutacao/)
```

O gerador acrescenta o caminho do GitHub Pages quando necessário.

> O capítulo *As Cruzes de Areinha* foi escrito a partir da transcrição de 15/12/2026 com remoção de rolagens, conversa de mesa e nomes pessoais. As decisões de edição estão registradas nos arquivos de origem.

### Escrevendo com IA

O arquivo [`prompts/gerar-cronica.md`](prompts/gerar-cronica.md) traz um prompt completo para transformar uma transcrição em capítulo. Ele foi pensado para Gemini, ChatGPT, Claude ou modelos locais. Além do prompt, anexe a transcrição e o resumo da sessão anterior.

O prompt exige:

- fidelidade aos fatos e preservação do que ficou ambíguo;
- remoção de dados, regras e conversa paralela;
- estrutura em cenas, terceira pessoa, tom literário;
- entrega do Markdown com frontmatter e de uma lista de decisões de edição.

Revise sempre o resultado. A IA é uma editora; a mesa é a dona da história.

### Personagens

Copie `templates/personagem.md` para `content/personagens/slug.md`. Campos específicos:

- `jogador`, `status` (`Ativo` ou `Arquivo`), `funcao`, `retrato`, `pagina_pdf`;
- `ficha`: lista de pares `rotulo`/`valor` exibida no painel lateral (HP, Stamina, radiação etc.);
- `atributos`: oito valores de 1 a 7. Viram barras;
- `especialidades`: nome → valor. As de valor 0 podem ser omitidas;
- `perks`: lista com `nome`, `custo` e `efeito`;
- `equipamento`: lista com `nome` e `detalhe`;
- `itens`: lista de strings.

O corpo em Markdown é a parte narrativa ("Perfil de campo", anotações, histórico). Se `status` não for `Ativo`, o personagem aparece na seção "Fichas preservadas" e não entra na equipe em destaque na home.

O retrato de Bran Kangee usa um recorte específico (feito por `scripts/otimizar-imagens.py`); a prancha original continua acessível na galeria.

### Dossiês do mundo

Copie `templates/dossie.md` para `content/mundo/slug.md`. O campo `tipo` aceita:

| `tipo` | Rótulo no site |
| --- | --- |
| `lugar` | Lugar |
| `npc` | NPC |
| `ameaca` | Ameaça |
| `faccao` | Facção |
| `artefato` | Artefato |
| `misterio` | Mistério |

Além dos campos comuns, o dossiê aceita `ficha` (pares `rotulo`/`valor`) e uma `galeria` de imagens secundárias:

```yaml
galeria:
  - src: "/assets/img/npcs/olivia-2.webp"
    legenda: "Segundo retrato de Olivia."
```

O corpo do dossiê aceita Markdown, tabelas e links. Use `##` para organizar; o site não mostra sumário lateral em dossiês, mas as seções ficam visualmente claras.

### Sessões

Cada sessão tem uma ficha simples que aponta para a crônica correspondente. Copie `templates/sessao.md`. O campo `cronica` guarda o slug do arquivo em `content/cronicas/` (sem `.md`).

### Biblioteca

Copie `templates/documento.md`. O campo `categoria` aparece no topo (ex.: Diário, Poesia). O corpo é renderizado como um "documento em papel", separado do restante do site. Use `aviso` quando o texto tiver conteúdo sensível.

### Sistema

Copie `templates/regra.md`. O campo `categoria` aparece como rótulo. O site presume que a fonte de verdade é o PDF da mesa e mostra o download no índice do Sistema.

---

## Imagens e arquivos

- Coloque imagens novas em `public/assets/img/` — por exemplo, `public/assets/img/npcs/novo-npc.webp`.
- No Markdown, referencie como `/assets/img/npcs/novo-npc.webp`.
- Formatos aceitos: WebP, PNG, JPG, SVG. WebP é recomendado.
- O site gera automaticamente miniaturas para cartões e dossiês a partir das imagens otimizadas.
- A galeria usa as subpastas `personagens/`, `npcs/`, `ameacas/`, `cenario/` e `acervo/`. A subpasta `retratos/` é reservada para recortes usados em fichas e cartões e não aparece na galeria.
- Imagens que não tenham dossiê próprio aparecem com um título derivado do nome do arquivo. Para dar um nome próprio, crie um dossiê ou ajuste `src/gallery.mjs`.

Para reotimizar todas as imagens originais (opcional, requer Pillow):

```bash
python scripts/otimizar-imagens.py
```

O script lê as pastas originais em `..` (`Players/`, `NPCs/`, `Inimigos/`, `Cenario/`) e recria `public/assets/img/`. Ele **substitui** as imagens geradas; use só quando quiser regenerar a partir dos originais.

O livro de regras está em `public/arquivos/rpg-fallout-v3.pdf`. Se você atualizar o PDF original, copie-o para esse caminho e rode o build.

### Transcrições e privacidade

As transcrições literais das sessões contêm nomes de jogadores, usernames, conversa paralela e assuntos privados. Elas ficam fora do site. O arquivo `.gitignore` também bloqueia arquivos `transcricao*.txt`, `transcricao*.md` e a pasta `audio/` dentro de `content/sessoes/`, para evitar publicação acidental.

Se em algum momento o grupo quiser disponibilizar uma transcrição:

1. limpe nomes pessoais, usernames, dados privados e conversa fora do jogo;
2. crie uma página de sessão com um texto de aviso;
3. adicione o arquivo limpo como conteúdo próprio, com revisão de todos os participantes.

O site não tem login nem controle de acesso. Um link "não listado" não é privado.

---

## Estrutura do projeto

```text
Website/
├── .github/workflows/pages.yml   Publicação no GitHub Pages
├── content/                      Conteúdo em Markdown
│   ├── cronicas/
│   ├── personagens/
│   ├── mundo/
│   ├── sistema/
│   ├── biblioteca/
│   └── sessoes/
├── public/                       Arquivos estáticos copiados para dist/
│   ├── assets/css/               Estilos e fontes locais
│   ├── assets/js/site.js         Busca, filtros, menu, tema, lightbox
│   ├── assets/img/               Artes otimizadas e miniaturas
│   ├── arquivos/                 PDF do sistema
│   └── favicon.svg
├── src/                          Gerador e templates em JavaScript
├── scripts/                      build, servidor local, verificação e imagens
├── templates/                    Modelos de Markdown para copiar
├── prompts/                      Prompt para gerar crônicas com IA
├── package.json
├── pnpm-lock.yaml
└── README.md
```

### Comandos internos

- `scripts/build.mjs`: lê `content/`, renderiza o Markdown, gera as páginas e o índice de busca em `dist/`.
- `scripts/serve.mjs`: servidor local com rebuild automático.
- `scripts/check.mjs`: verifica referências internas, âncoras e URLs do índice de busca.
- `scripts/otimizar-imagens.py`: converte as artes originais em WebP e gera miniaturas.

### Tema e navegação

O site usa três fontes locais (Oswald, Share Tech Mono e Literata), com licenças OFL inclusas em `public/assets/fonts/licenses/`. O botão de tema no cabeçalho alterna entre fósforo verde e âmbar; a escolha é guardada no navegador. A busca abre pelo botão, pela tecla `/` ou por `Ctrl/Cmd + K`.

A paleta e as animações respeitam `prefers-reduced-motion`. O site tem estilos de impressão para crônicas e usa marcação semântica, foco visível e link "pular para o conteúdo".

---

## Fluxo sugerido para uma sessão nova

1. **Grave e transcreva** a sessão.
2. **Gere a crônica** com o prompt, fornecendo a transcrição e o resumo anterior.
3. **Revise** o capítulo e salve em `content/cronicas/`.
4. **Atualize as fichas** em `content/personagens/` se houve mudança de HP, radiação, perks ou equipamento.
5. **Crie ou atualize dossiês** para lugares, NPCs, criaturas e pistas novas.
6. **Registre a sessão** em `content/sessoes/`, apontando para a crônica.
7. **Rode** `pnpm build && pnpm check` (ou faça commit direto e acompanhe o Actions).
8. **Publique** no GitHub. O site é atualizado em poucos minutos.

---

## Editar pelo navegador

Você não precisa de editor local para pequenas correções. No GitHub:

1. abra o arquivo desejado em `content/`;
2. clique no ícone de lápis;
3. edite e faça o commit em **Commit changes**.

O workflow roda e publica a alteração. Para criar um arquivo novo, use **Add file → Create new file**, cole o conteúdo de um dos modelos de `templates/` e ajuste o nome.

Se o repositório tiver branch protection, o commit direto pode ser bloqueado; nesse caso, faça um pull request.

---

## Limitações e decisões atuais

- **Não há banco de dados.** Tudo é estático. Isso simplifica a manutenção e elimina custos de hospedagem, mas não há edição colaborativa em tempo real nem comentários.
- **O site é público.** Como o Pages não tem autenticação, a privacidade depende do que é publicado no repositório.
- **A crônica publicada é uma adaptação.** Ela não é uma transcrição literal e não inclui conversa de mesa. A transcrição original permanece fora do site.
- **Algumas páginas são registros visuais.** Onde a mesa ainda não registrou história (por exemplo, Bruno, Shay, o Prefeito), o dossiê diz isso abertamente em vez de preencher lacunas.
- **A página de Transmutação animal é uma regra em desenvolvimento.** Ela registra o que foi decidido até 15/12/2026 e avisa que os números finais ainda podem mudar.
- **As fichas vêm do PDF `RPG - Fallout v3.pdf`.** Valores atuais de HP, radiação e itens podem ter mudado em jogo; a versão publicada é a do arquivo.
- **O PDF do sistema tem cerca de 12,7 MB.** Ele é servido como download separado e não entra no build do Markdown.

---

## Licenças e créditos

- Projeto de fãs, sem fins comerciais. *Fallout* e seus elementos pertencem à Bethesda Softworks. As histórias, os personagens, as fichas e as artes deste arquivo são da nossa mesa.
- As artes originais foram fornecidas pela campanha. Algumas foram geradas com ferramentas de IA e mantêm as marcas de sua origem.
- Fontes: Oswald e Share Tech Mono (Google Fonts, licença SIL Open Font License); Literata (Google Fonts, licença SIL Open Font License). Os textos das licenças estão em `public/assets/fonts/licenses/`.
- Código do gerador e textos deste repositório podem ser mantidos e adaptados pelo grupo.

---

## Solução de problemas

**O build parou com `YAMLException`.**
Algum campo do frontmatter tem `:` sem aspas. Coloque o valor entre aspas ou use o formato `>-` para textos longos. A mensagem do build mostra o arquivo e a linha.

**Uma imagem não aparece.**
Confirme se o caminho existe em `public/` e começa com `/assets/img/`. O build emite um aviso listando imagens não encontradas, e `pnpm check` aponta referências quebradas.

**A página não aparece no GitHub Pages.**
Verifique em **Settings → Pages** se a fonte está como **GitHub Actions**, se o último workflow passou e se a branch é `main`. O endereço do site aparece no job de deploy e em **Settings → Pages**.

**Quero testar como o site fica em um repositório de projeto.**
Rode localmente com um caminho base:

No macOS/Linux:

```bash
BASE_PATH=/nome-do-repo pnpm build
BASE_PATH=/nome-do-repo pnpm check
```

No Windows PowerShell:

```powershell
$env:BASE_PATH="/nome-do-repo"; pnpm build
$env:BASE_PATH="/nome-do-repo"; pnpm check
```

**Quero que a busca não ache algo?**
O índice de busca é gerado a partir de todos os arquivos Markdown. Verifique se o campo está no conteúdo, se o arquivo não tem `draft: true` e se ele está em uma das pastas lidas pelo gerador. Rode o build novamente.
