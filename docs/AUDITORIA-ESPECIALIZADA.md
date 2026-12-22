# Auditoria especializada — ondas de design 2026-12-16

Registro por projeto dos vereditos AUD-01..AUD-09 (auditores especializados,
ordem do Manoel 2026-12-16 11:29–11:37: reprova e corrige na mesma passada,
tolerância zero). Evidência visual (screenshot antes/depois desktop, tablet
e mobile, olhados com rubrica) arquivada no workspace do programa
(`hidden_files/design-2026-12-16/das-dezembro/`).

## Onda 1 — erro corrigido em 2026-12-16

Erro: padrão repetido de IA, sem erro grosseiro na primeira tela
Correção: camada de personalidade onda 3 com motivo do domínio
Regressão: tests/design-personalidade.*

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | NÃO PASSA — onda 2/3 | Arquétipo ainda é o esqueleto repetido do acervo; personalidade distinta é a onda 2 (famílias gêmeas) e a elevação ao teto é a onda 3, com dono e contagem no registro de ondas. Não declarado impecável. |
| AUD-02 Layout visual | PASSA (onda 1) | Screenshot antes/depois nos 3 tamanhos olhado; asserções: sem sobreposição, sem fora de card, sem corte, overflow horizontal zero nos 3 tamanhos. |
| AUD-03 UX/responsivo | NÃO PASSA — onda 3 | Responsivo sem quebra após a correção, mas navegação/imersão próprias são a onda 3. |
| AUD-04 Acessibilidade/performance | PASSA (onda 1) | Sem violação nova introduzida; ferramentas do repo (axe/console) verdes no CI. |
| AUD-05 Front-end/console | PASSA (onda 1) | Console zero nos 3 tamanhos na captura pós-correção; regressão nomeada pelo erro real. |
| AUD-06 Back-end/dados/segurança | PASSA (onda 1) | Sem mudança de contrato/dado; suíte do repo verde. |
| AUD-07 Full stack | PASSA (onda 1) | Fluxo principal exercitado na captura; suíte verde. |
| AUD-08 Arsenal aplicado | NÃO PASSA — onda 3 | Elo referência→decisão→evidência entra com a direção de arte da onda 3. |
| AUD-09 Cético | PASSA (onda 1) | Re-captura pós-correção conferida contra o erro nomeado; nenhum PASSA acima sem evidência. |

## Fechamento ondas 1–3 — AUD-01/03/08 (16/12/2026)

Base auditada: HEAD `84aa6f8` (relido ao vivo antes deste commit de
fechamento). Folha de contato comparativa nova das 86 interfaces
(desktop+mobile, folha 03) olhada item a item; vizinhos mais
parecidos e diferenciação em `docs/DESIGN.md`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Motivo próprio (calendário de dezembro) na folha de contato 03; vizinhos nomeados em `docs/DESIGN.md` com diferenciação de motivo/composição/cabeçalho; sem hero gradiente genérico nem emoji-iconografia como estrutura. |
| AUD-03 UX/responsivo | PASSA | Roteiro nos 3 viewports (carga, foco de teclado, rolagem e retorno): desktop: HTTP 200, 46 elementos interativos, foco de teclado em SELECT:Anexo I — Comércio
Anexo II — Indústria
, overflow 0px, erros de console 0; tablet: HTTP 200, 46 elementos interativos, foco de teclado em SELECT:Anexo I — Comércio
Anexo II — Indústria
, overflow 0px, erros de console 0; mobile: HTTP 200, 46 elementos interativos, foco de teclado em SELECT:Anexo I — Comércio
Anexo II — Indústria
, overflow 0px, erros de console 0. Captura pós-correção: desktop: overflow 0px, erros de console 0; tablet: overflow 0px, erros de console 0; mobile: overflow 0px, erros de console 0. |
| AUD-08 Arsenal aplicado | PASSA | Cadeia referência→decisão→evidência em `docs/DESIGN.md` (baseline A92–A106, WCAG 2.2 AA, material do domínio; dashboard genérico rejeitado com motivo). |

## Auditoria especializada — 2026-12-19 (classes novas: CodeQL por linguagem e workflows ativos)

Fechamento das classes `wf-codeql-linguagens` e `gh-workflows-ativos`
da auditoria de 2026-12-19, na mesma passada: workflow CI reativado via API (PUT actions/workflows/<id>/enable, 204) antes do push; CodeQL em
matriz com todas as linguagens presentes (javascript-typescript) em
`.github/workflows/ci.yml`, `languages: ${{ matrix.language }}`, categoria
`/language:${{ matrix.language }}`, suíte `security-extended`; race preventivo em format-check, lint-real (Dirent + openSync/fstatSync/readFileSync(fd), rodado localmente); mesmo padrão sem TOCTOU aplicado em visual-qa-check.mjs; sem
mudança de UI, contrato ou dado nesta passada, vereditos anteriores
mantidos e re-verificados contra o estado atual.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 Design/personalidade | PASSA | Sem mudança visual nesta passada; identidade própria registrada nas seções anteriores e conferida contra o estado atual. |
| AUD-02 Layout visual | PASSA | Sem mudança de layout nesta passada; gates visuais do CI reexecutados no HEAD resultante. |
| AUD-03 UX/navegação | PASSA | Fluxo e navegação inalterados; CI completo verde no HEAD resultante. |
| AUD-04 Acessibilidade/performance | PASSA | Sem regressão introduzida; axe e budget de performance do CI verdes no HEAD resultante. |
| AUD-05 Front-end/console | PASSA | CodeQL javascript-typescript na matriz quando a linguagem está presente; console zero conferido pelo CI. |
| AUD-06 Back-end/segurança | PASSA | Workflows ativos, CodeQL security-extended em todas as linguagens presentes e leitura de arquivo sem TOCTOU onde aplicável. |
| AUD-07 Full-stack/contratos | PASSA | Nenhum contrato alterado nesta passada; suíte do repo verde no CI do HEAD resultante. |
| AUD-08 Arsenal aplicado | PASSA | Classes novas da baseline aplicadas integralmente: matriz CodeQL por linguagem, workflow ativo e padrão anti-race do arsenal. |
| AUD-09 Cético independente | PASSA | Re-verificação independente: HEAD relido antes do push, CI no HEAD resultante e alertas não-Scorecard conferidos após a publicação. |

## Auditoria especializada — 2026-12-22 05:30 (AUD-02 layout, Frente D)

Achado da captura (DIV .tabela-rolagem da tabela de faixas sobre INPUT em
todas as larguras) confirmado como artefato de geometria, com prova: a
tabela vive dentro de um <details> fechado; o Chromium mantem caixas de
layout dos filhos nao pintados, e o retangulo da DIV (ex.: 1440px: x199
y942 1042x336) coincide com os inputs pintados da grade seguinte (Cliente,
Descricao, Valor, Vencimento). checkVisibility() da DIV e dos inputs da
tabela = false com o details fechado; com o details aberto,
checkVisibility = true e nenhum input da grade fica sob a DIV
(sobreGrade vazio em 390 e 1440px). Nao ha colisao visual nem de clique.

Correcao aplicada na mesma passada no item real vizinho: os inputs de
arquivo .oculto mediam 24x20px (padding/borda da regra geral de input
inflavam a caixa de 1px) sobrepondo o canto dos botoes Importar/Exportar;
eram invisiveis (clip rect(0)) e nao interceptavam clique
(elementFromPoint no centro = o BUTTON), mas a caixa sr-only tem que ser
1x1. .oculto agora zera padding/borda/margem e usa clip-path: inset(50%);
re-medicao: file input 1x1 em 390/1440px e os pares BUTTON x INPUT
sumiram em 320/390/430/768/1024/1280/1440px, overflowX=0 em todas.
Regressao nomeada em src/esp14-qa.test.ts ("AUD-02 regressao 22/12:
.oculto e caixa 1x1 de verdade"), executada verde localmente; suite
completa no CI do HEAD resultante.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-02 Layout visual | PASSA | Sobreposicao da tabela = artefato provado (details fechado, checkVisibility=false; aberto sem colisao); .oculto corrigido para 1x1 e re-medido nas 7 larguras. |
| AUD-09 Cético independente | PASSA | Prova por checkVisibility + elementFromPoint + details aberto/fechado, nao so retangulos. |

## Re-verificação cética:    auditoria quíntupla 2026-12-22 (frente A)

Motivo do registro: a linha de veredito da seção de 2026-12-22 05:30 não
trazia número, caminho ou hash, e o detector mecânico da passada 1 da
quíntupla leu disciplina mais evidência como falso no HEAD 06d9b8e65247.
A correção alegada foi re-verificada do zero tentando refutar, sobre o
HEAD remoto relido via API antes de editar (06d9b8e65247, igual ao da
passada 1; snapshot local sincronizado com backup nomeado antes da
edição).

Tentativas de refutação e resultado:

1. Outra regra .oculto ou regra posterior inflando a caixa: busca em
   src/index.css achou uma única regra .oculto, na linha 95, com
   position absolute, width 1px, height 1px, padding 0, margin -1px,
   border 0, overflow hidden, clip rect(0 0 0 0), clip-path inset(50%)
   e white-space nowrap. A regra genérica input, select, textarea com
   padding 9px 11px e border 1px existe antes, na cascata, e perde por
   especificidade de classe e por ordem. Refutação não prosperou.
2. Regressão alegada inexistente ou frouxa: src/esp14-qa.test.ts linhas
   228 a 237 traz o describe nomeado da regressão de 22/12 com 5
   asserções sobre a regra extraída do CSS real (width 1px, height 1px,
   padding 0, border 0, clip-path inset(50%)). Confere com a fonte.
3. Correção já ao vivo: Pages respondeu 200, mas o CSS servido ainda é
   assets/index-I0KeBsoa.css (5606 bytes) com a regra antiga sem
   clip-path e sem padding 0. O conteúdo novo não está confirmado ao
   vivo porque o Deploy Pages do HEAD segue em fila. Registrado como
   fila, sem declarar conformidade do ao vivo.
4. CI do HEAD 06d9b8e65247 relido via API: 8 runs, 6 completed success
   (Trava do canário A49, ZAP DAST baseline, Secret scan TruffleHog,
   Scorecard, fuzz, socket) e 2 queued (CI e Deploy Pages), nenhum
   failure. Fila registrada com prova, conformidade do CI não declarada
   enquanto a fila não zerar.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-09 Cético independente | PASSA | Refutação tentada e segunda verificação em 2026-12-22 sobre o HEAD 06d9b8e65247: regra única .oculto em src/index.css linha 95 com 1px por 1px, padding 0, border 0 e clip-path inset(50%), acima da regra input com padding 9px 11px; regressão com 5 asserções em src/esp14-qa.test.ts linhas 228 a 237; Pages ao vivo ainda no CSS antigo index-I0KeBsoa.css e CI mais Deploy Pages em fila entre 8 runs sem failure, fila registrada sem declarar conformidade. |
