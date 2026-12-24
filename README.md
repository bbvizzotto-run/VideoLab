# VideoLab

[![DOI](https://zenodo.org/badge/github/1509975013.svg)](https://doi.org/10.5281/zenodo.25601352)

[English version](README.en.md)

Aulas interativas e laboratórios de codificação de vídeo, reunidos em um launcher no estilo de TV. Roda no navegador, sem instalação e sem servidor.

**Endereço:** https://bbvizzotto-run.github.io/VideoLab/

Prof. Bruno B. Vizzotto, UNIPAMPA Campus Alegrete.

## Links para o Moodle

| O que abrir | Endereço, depois de `…/VideoLab/` |
|---|---|
| Página de uma aula, com laboratórios e capítulos | `index.html#/aula/9` |
| A aula, direto | `assistir.html?aula=9` |
| A aula em um capítulo | `assistir.html?aula=9&cap=custo` |
| Só um laboratório | `assistir.html?aula=9&lab=custo` |
| Laboratórios de um módulo | `index.html#/laboratorios/predicao` |

Acrescente `lang=en` para abrir em inglês: `assistir.html?aula=9&lang=en`, `index.html?lang=en#/aula/9`.

Os nomes dos capítulos (`custo`, `blocos`…) estão em `dados/catalogo.js`.

## Estrutura

```
index.html                 launcher
assistir.html              abre aulas, laboratórios e videoaulas
dados/catalogo.js          catálogo: o arquivo a editar para incluir conteúdo
dados/catalogo.en.js       títulos e resumos em inglês
conteudo/aulas/            uma pasta por aula, com o HTML autocontido; em en/, a versão em inglês
conteudo/laboratorios/     laboratórios independentes (há um _modelo para copiar)
conteudo/videos/           videoaulas em mp4
assets/capas/              imagens das aulas (1280×720) e dos laboratórios (640×360)
ferramentas/verificar.mjs  confere o catálogo
ferramentas/traducao/      gera as aulas em inglês
```

## Como incluir conteúdo

**Atualizar uma aula.** Substitua o `index.html` da pasta dela. Nada mais muda, desde que as seções mantenham o mesmo `id`. Depois, gere de novo a versão em inglês (veja abaixo).

**Nova aula.**
1. Crie `conteudo/aulas/19-nome-da-aula/index.html`.
2. Copie uma entrada de `aulas` em `dados/catalogo.js` e ajuste `n`, `pasta`, `titulo`, `resumo` e `capitulos`. O `id` de cada capítulo é o `id` da seção no HTML.
3. Inclua o número em um dos `modulos`.
4. Capa opcional: `assets/capas/aulas/19.webp`. Sem ela, aparece uma capa simples com o número.

**Laboratório dentro de uma aula.** Acrescente `lab: { titulo, resumo }` ao capítulo. Ele passa a aparecer em Laboratórios e abre isolado. Capa: `assets/capas/labs/19-id.webp`.

**Laboratório independente.** Copie `conteudo/laboratorios/_modelo`, troque o nome da pasta e inclua em `laboratorios`:

```js
laboratorios: [
  { pasta: 'psnr-ao-vivo', titulo: 'PSNR ao vivo', resumo: 'Uma frase.', modulo: 'fundamentos' }
]
```

A capa, opcional, fica na própria pasta como `capa.webp`.

**Videoaula.** Preencha `video` na aula, com o nome de um arquivo de `conteudo/videos/` ou um link do YouTube. O botão "Assistir à videoaula" aparece sozinho.

Para conferir tudo: `node ferramentas/verificar.mjs`.

## Inglês

O site abre no idioma do navegador e tem um botão para trocar. O que não tiver tradução aparece em português.

As aulas em `en/` são geradas a partir do original. Não edite esses arquivos: a próxima geração apaga a mudança.

```
cd ferramentas/traducao && npm install && cd ../..   # só na primeira vez
node ferramentas/traducao/gerar.mjs 9                # aula 9; sem número, todas
```

Se houver texto novo, o programa cria `ferramentas/traducao/faltando.json`. Preencha o inglês ao lado de cada trecho e rode de novo. Para corrigir uma tradução, edite `memoria.json` e gere a aula outra vez.

Títulos, resumos e capítulos ficam em `dados/catalogo.en.js`. Um laboratório independente em inglês vai em `conteudo/laboratorios/<pasta>/en/index.html`, com `en: true` no catálogo.

## Navegação

Setas movem o foco, Enter abre, Esc volta. Mouse, toque e controle remoto de TVs com navegador também funcionam. O progresso fica guardado apenas no navegador do aluno.

## Licenças

Código sob licença MIT. Quadros de *Big Buck Bunny*, © Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). As demais imagens têm crédito no fim de cada aula. Fonte Barlow, [SIL OFL](assets/fontes/OFL.txt).
