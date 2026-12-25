# Changelog — DAS Dezembro

## Não publicado

### Corrigido
- Baselines visuais de tablet e mobile atualizadas com as capturas do
  próprio runner do CI, após revisão visual: a retirada do travessão do
  texto visível encurtou linhas e refluiu o layout, sem defeito de
  interface. O teto de diferença de 6% permanece intacto.

## [1.0.0] — 2026-12-14

### Adicionado
- Simulador local do acerto do regime de caixa do Simples Nacional na
  competência de dezembro/2026 (Resolução CGSN nº 196/2026, art. 144-C):
  importa recebíveis (CSV colado/arquivo ou manual), classifica recebido
  em dezembro × acerto, calcula DAS com e sem acerto e a reserva para
  20/01/2027 (sem parcelamento do acerto).
- Exemplo publicado como caso de teste rotulado: R$ 50.000 recebidos +
  R$ 120.000 a receber = DAS de R$ 17.952 contra R$ 5.280 (alíquota
  efetiva de 10,56% informada).
- Tabelas dos Anexos I–V como dados versionados e editáveis
  (`src/lib/anexos.ts`, LC 123/2006 com redação da LC 155/2016, fonte e
  data de conferência; edição por faixa na tela com restauração).
- Alerta de mudança de faixa/RBT12 e de limite do Simples, cenário de
  antecipação de recebimentos, concentração do acerto por cliente e por
  vencimento, relatório para o contador, CSV/JSON/impressão.
- Aplicativo desktop Electron (100% local, IPC validado, sandbox, CSP) e
  demonstração web no GitHub Pages com a mesma interface.
- CI completo: testes (unidade, fuzz, interface), lint, typecheck, build,
  pacote Electron com teste de fumaça, npm audit, Gitleaks com trava A51,
  TruffleHog, Semgrep, CodeQL, Trivy, Socket, dependency review, SBOM,
  zizmor, console silencioso (A39), ZAP, Scorecard, uptime e Pages.
