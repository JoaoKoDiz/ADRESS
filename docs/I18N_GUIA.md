# ADRESS em dois idiomas — guia técnico

Idiomas: **português do Brasil** (`pt`, padrão) e **inglês** (`en`). A escolha fica em **Configurações → Idioma / Language**
(tela inicial) e também no painel **PAUSA** (MENU) durante a partida. Fica salva em `adress.lang.v1`.
O inglês é uma **adaptação criativa**, não tradução literal; nomes e termos fixos estão em `docs/I18N_GLOSSARIO.md`.

## Núcleo (`src/i18n.js`)

| Função | Para quê |
|---|---|
| `L(pt, en)` | Escolhe agora. Use dentro de funções que rodam de novo na troca (desenho por quadro, `render()` chamado pelo `onLang`). |
| `loc(pt, en)` | Valor bilíngue "guardável"; resolvido depois com `tx(v)`. Os dois lados podem ser texto, lista de falas, objetos. |
| `tx(v)` | Texto comum volta igual; `loc` → idioma atual; função `f(lang)` → `tx(f(lang))`. Sempre seguro chamar. |
| `isLoc(v)` | `loc(...)` ou função. |
| `onLang(fn)` / `onLangWeak(alvo, fn)` | Avisos de troca de idioma (o fraco some quando o alvo é coletado). |
| `getLang()` / `isEN()` / `setLang(l)` | Idioma atual / trocar (salva e avisa todos). |
| `localizeDom(root)` | `<span data-en="Play">Jogar</span>` (e `data-en-title`, `data-en-aria-label`, `data-en-placeholder`, `data-en-alt`). Só em elementos-folha. |
| `fmtInt(n)` | 8.910 / 8,910. |

## Regras de contrato (todos os módulos)

1. **Toda função que mostra texto aceita `loc`** (ou função) e chama `tx()` na hora de exibir.
2. **Texto visível se atualiza na troca, sem reiniciar nada**: ou é recalculado a cada quadro (HUD: `hud.setMain/setSub/...`
   recebem o texto já resolvido do `main.js` a cada quadro), ou o módulo se inscreve com `onLang` e se redesenha no mesmo estado
   (mesma subtela, mesma página, mesmo item selecionado). Nunca reabrir/recriar telas nem disparar eventos de novo.
3. **Salvos usam identificadores fixos** (itens `slot:valor`, bairros por índice, missões por `id`, serviços por `id`, chaves da
   história). Nunca guardar texto exibido no `localStorage`. Comprar algo em português e trocar para inglês mantém comprado e equipado.
4. **Diálogos** (`talkBox.show(loc(PT, EN), cb, opts)`): as duas versões têm **o mesmo número de falas**, na mesma ordem (gestos,
   câmera e eventos são indexados por fala). Preservar negritos (`{ b: '…' }`), pausas (`{ p: s }`) e "[...]" (pausa de pensamento).
   Trocar o idioma com a caixa aberta redesenha **a mesma fala no mesmo ponto** (proporcional), sem chamar `onAdvance`/`cb` de novo.
   `note(label, parts, cb)` e `warn(parts)` também aceitam `loc`.
5. **Cenas sincronizadas** (falas automáticas `auto: true` com música/câmera): a fala em inglês deve ter duração parecida
   (`lineDuration` depende do tamanho; mire em ±15% do número de letras do português).
6. **Texturas com texto**: `textTexture(loc('VENDE-SE', 'FOR SALE'), …)` redesenha a mesma textura na troca (malhas fundidas por
   `bakeStatic` continuam funcionando). Canvas desenhado à mão: `relangTexture(tex, canvas => desenhar(canvas))`, com o desenho usando `L()`.
   Placas: inglês **em maiúsculas e no máximo do tamanho do original** quando possível.
7. **Nunca traduzir**: ADRESS (marca; nunca "ADDRESS"), BiteHop, títulos de músicas e nomes de artistas, GRILLBY'S/OPEN,
   CAFFÈ · RISTORANTE (italiano de Veneza), nomes de estrelas. **K** e **R** são identificadores internos: não aparecem onde o
   português não mostra.
8. **Português intacto**: o texto em português continua exatamente como era (nada de "melhorar" o original).
9. **Pistas**: a frase inteira é gerada no idioma escolhido a partir dos mesmos dados (etiquetas da casa/lugar), nunca juntando
   pedaços de idiomas diferentes. Preservar lado da rua, direção, cor, quantidade, referência e de quem é a perspectiva.

## Onde fica o inglês

- Textos curtos de interface: ao lado do português, com `L()`/`loc()`.
- Tabelas grandes (falas de moradores, pistas): em `src/i18n/en/*.js`, com **as mesmas chaves, formatos e tamanhos de lista**
  das tabelas em português (o motor escolhe por índice e desenha no idioma atual).
