# Runbook de operação: DAS Dezembro

Procedimento de operação derivado do README, dos workflows em
`.github/workflows/` e de `docs/ROLLBACK.md` e `docs/SLO.md` deste
repositório. Sem endpoint, contato ou etapa inventados: o que não
existe aqui não está neste roteiro.

## Escopo

Simulador local da reserva para o DAS de dezembro de 2026 de empresa do Simples no regime de caixa, com o acerto dos recebíveis não recebidos até 31/12/2026 e vencimento em 20/01/2027. Demonstração web estática e aplicativo desktop Electron; dado financeiro fica na máquina e o simulador não apura o DAS oficial nem substitui o contador, conforme o avisó do README.

## Subida local

- `npm ci` e `npm run dev` sobem o Vite em `http://127.0.0.1:5173`.
- Desktop: `npm run build` e `npm start` abrem o aplicativo Electron;
  `npm run dist` gera AppImage e `.deb` em `release/`.
- Verificação: `npm test`, `npm run lint`, `npm run typecheck` e
  `npm run console-check`, conforme o README e o `package.json`.

## Publicação

- Push na `main` dispara `.github/workflows/pages.yml` (Deploy Pages),
  publicando https://manoelvictord.github.io/das-dezembro/ com o
  exemplo rotulado do README.
- Release sai por tag no padrão `v*.*.*`, pelo workflow `release.yml`.

## Saúde e verificação

- `uptime.yml` roda de hora em hora (cron `0 * * * *`) contra a
  demonstração publicada; `docs/SLO.md` fixa orçamento de erro mensal
  de 1% das verificações de uptime.
- Antes de publicar: suite verde, console silenciosó e conferência do
  selo de cada recebivel em texto (entra no acerto, recebido em
  dezembro, recebido antes de dezembro), nunca só na cor.

## Incidente

- Cálculo ou tabela de anexo divergente: confira primeiro `src/lib/anexos.ts`, onde vivem as alíquotas dos Anexos I a V com fonte e data de conferência citadas no README, corrija com teste e republique; nunca ajuste o número só na tela publicada.
- Registre o que foi observado, o commit em produção e o horário
  antes de corrigir; correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e o roteiro de
  `INCIDENT-RESPONSE.md` quando ele existir na raiz.

## Rollback

- Identifique a última release ou tag boa em GitHub Releases.
- Restaure o artefato dela (no Pages, redeploy do commit da tag; em
  serviço ou binário, a imagem ou o instalador da release), sem tocar
  dado do usuário, conforme `docs/ROLLBACK.md`.
- Verifique depois da restauração: página ou serviço abrindo, console
  limpo e suíte verde no commit restaurado.
- Registre causa e correção no `CHANGELOG.md` antes de nova release.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo de resposta que não esteja em
  `SUPPORT.md` ou `docs/SLO.md`.
