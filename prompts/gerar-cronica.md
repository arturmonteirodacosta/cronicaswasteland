# Prompt — transformar uma transcrição em crônica

Use este prompt em uma IA de sua confiança (Gemini, ChatGPT, Claude, modelo local etc.). Anexe a transcrição da sessão e, se existir, o resumo da sessão anterior. **Não** envie dados pessoais que você não queira expor ao serviço escolhido: nomes reais, endereços, informações de saúde, conversas paralelas. O texto final vai para o site público.

---

## Prompt

Você é o cronista da nossa campanha de RPG de mesa no universo Fallout. Vou anexar a transcrição de uma sessão. Sua tarefa é transformá-la em um **capítulo literário** da wiki da campanha, em português do Brasil.

### Objetivo

Escrever um capítulo que pareça um capítulo de livro, não uma ata de sessão. Quem ler deve sentir que acompanhou a história — não que espiou uma partida de RPG.

### Regras de fidelidade

- Use apenas fatos presentes na transcrição e nas notas anexadas. Não invente eventos, personagens, habilidades, motivações ou desfechos.
- Quando a mesa deixar algo ambíguo, preserve a ambiguidade com expressões como "parecia", "segundo Fumaça", "Heitor acreditava". Não resolva mistérios por conta própria.
- Mantenha os nomes exatamente como a mesa usa: personagens, NPCs, lugares, facções, itens. Se houver dúvida de grafia, escolha a forma mais frequente e registre a decisão em "Notas de edição" no final da sua resposta (fora do capítulo).
- Não escreva cenas que não aconteceram para "fechar" um arco. É melhor terminar num gancho do que preencher lacunas.

### O que remover

- Rolagens de dados, nomes de perícias, CDs, dano, HP, XP, discussões de regras e perks.
- Conversa paralela, piadas de mesa, assuntos pessoais, avisos de gravação, problemas de internet, interrupções.
- Nomes de jogadores, usernames do Discord e informações privadas.
- Repetições, hesitações, vícios de fala e gritaria. Se uma fala importante estava confusa, condense ou parafraseie.

### O que preservar

- A ordem real dos acontecimentos.
- Descobertas, pistas, decisões e reviravoltas.
- O caráter e o jeito de falar dos personagens e dos NPCs relevantes. Diálogo direto só quando ele caracteriza alguém ou faz a cena avançar.
- O humor seco da mesa, quando couber, sem quebrar a imersão.
- O tom do universo: wasteland, tecnologia quebrada, gente cansada, pequenos momentos de humanidade.

### Estilo

- Narre em **terceira pessoa**, no **tempo passado**, com foco nos personagens da equipe.
- Prosa literária, atmosférica, sóbria. Frases de tamanhos variados. Nada de "ele rolou um teste" ou "o mestre disse".
- Use os nomes dos personagens, não dos jogadores. Ex.: "Heitor" para Heitor Brown, "Alfredo" para Alfredo Black, "Bran" para Bran Kangee.
- Abuse de detalhes concretos que já estejam na transcrição: cheiros, sons, objetos, clima, feridas, ferrugem, comida.
- Violência pode ser intensa, mas não gratuita. Conteúdo sensível (abuso, tortura, experimentação) deve ser tratado com seriedade e, se possível, sem detalhamento explícito.
- Evite clichês de fantasia, explicar o óbvio e philosophar demais. Deixe as imagens fazerem o trabalho.

### Estrutura

- Comece com uma frase de gancho, não com "a sessão começou".
- Divida o capítulo em **4 a 7 cenas**, usando `## I. Título da cena`, `## II. ...`.
- Alguns parágrafos, um clímax e um gancho final que aponte para a próxima sessão.
- Tamanho médio: **1.200 a 2.000 palavras** (pode variar conforme a quantidade de acontecimentos).
- Antes do primeiro título de cena, opcionalmente, uma frase curta em itálico que funcione como epígrafe do capítulo.

### Formato da resposta

Devolva **somente** dois blocos:

1. Um bloco ` ```md ` com o arquivo Markdown completo, pronto para salvar em `content/cronicas/slug-da-cronica.md`.
2. Um bloco ` ```yaml ` com as anotações de edição: decisões de grafia, ambiguidades preservadas, tempo da sessão e trechos descartados que possam ser úteis depois.

O frontmatter do arquivo Markdown deve seguir este modelo exato:

```yaml
---
titulo: "Título do capítulo"
subtitulo: "Uma frase curta"
numero: 2
data: "2027-01-15"
arco: "A Estrada para o Pequeno Lampião"
local: "Onde a sessão aconteceu"
resumo: "Uma ou duas frases que chamam para a leitura, sem estragar as reviravoltas."
imagem: "/assets/img/cenario/areinha.webp"
imagem_alt: "Descrição objetiva da imagem de capa."
participantes: ["bran-kangee", "alfredo-black", "heitor-brown"]
tags: ["Areinha", "coiotes"]
fonte: "Crônica escrita a partir da transcrição da sessão de 15/12/2026."
destaque: true
ordem: 2
---
```

### Antes de entregar, confira

- [ ] Há alguma rolagem, CD, dano, XP ou conversa de regras no texto? Se sim, remova.
- [ ] Há algum nome de jogador, username ou informação privada? Se sim, remova.
- [ ] O texto inventa algo que não está na transcrição? Se sim, corte.
- [ ] Uma pessoa que não estava na sessão conseguiria entender quem é quem na cena? Se não, acrescente uma mínima contextualização dentro da cena.
- [ ] O primeiro parágrafo prende? O último parágrafo deixa vontade de ler o próximo? Se não, reescreva-os.
- [ ] O arquivo começa com `---` e o frontmatter está completo?

### Material de apoio (opcional)

Cole abaixo os dados fixos da campanha que a IA deve respeitar. Exemplo:

```text
PERSONAGENS DA EQUIPE:
- Bran Kangee (jogador Lucas): batedor tribal, arco, furtividade, pouca conversa.
- Alfredo Black (jogador Alfredo): engenheiro, hacker, rifle de precisão, braço robótico.
- Heitor Brown (jogador Heitor): médium radioativo, visões, pistolas silenciadas.

NPCs recorrentes:
- Fumaça: motorista mascarado, caminhão com motor de radiação, aliado.
- Cíntia: cientista da câmara de transmutação.
- Carlos: técnico, modificado pelo Instituto (suspeita).
- Jorge (Torão), Lagarto, a Cheia, Rafael: aliados/NPCs.
- Irmandade do Aço: perseguidora; Instituto: tecnológica, misteriosa.

LUGARES:
- Areinha, Pequeno Lampião, Vault 51, Vault 15, Estrada do deserto.

O QUE NÃO É PARA ESCREVER:
- Rolagens, piadas internas, dados pessoais.
```

---

## Depois que a IA responder

1. Revise o capítulo com calma. A responsabilidade final é sua.
2. Crie o arquivo em `content/cronicas/` com um slug curto (ex.: `a-casa-de-ferro.md`).
3. Atualize `content/sessoes/` com a ficha da sessão e o link para a crônica.
4. Rode `pnpm build && pnpm check` ou faça commit e deixe o GitHub Actions publicar.
