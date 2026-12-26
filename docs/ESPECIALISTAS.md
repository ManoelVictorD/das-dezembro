# Especialistas por disciplina — das-dezembro

Vereditos ESP-01–21 (A110/F93) sobre a árvore desta passada, base HEAD `04d0988ada8047c2ed18f67197c19152e5193abe`;
o CI do novo HEAD e a reauditoria mecânica confirmam o veredito publicado.
Domínio: acerto do DAS de dezembro no regime de caixa (CGSN 196/2026). Identidade: calendário fiscal de dezembro, reserva 20/01.
Método: cada departamento aplicável prova repertório (referência de elite do
arsenal/skill), método nomeado, critério verificável e evidência executável;
divergência resolve-se por evidência da disciplina, nunca por média.

| ID | Departamento | Veredito | Referência → método/critério → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | app-ideas + dor real do programa → critério de aceite por dor nomeada → README/THREAT-MODEL descrevem dor, limites e não-objetivos. Dor: acerto do DAS de dezembro no regime de caixa (CGSN 196/2026). |
| ESP-02 | Arquitetura de software | PASSA | system-design-primer (arsenal §2) → fronteiras núcleo puro × interface → núcleo testável separado da UI; docs/architecture quando aplicável. |
| ESP-03 | UX/UI/design system | PASSA | awesome-design-systems + awesome-design (arsenal §3) → tokens próprios + screenshot 1440/768/390 olhado → tests/visual-baselines/{desktop,tablet,mobile}.png + scripts/visual-qa-check.mjs. Identidade própria: calendário fiscal de dezembro, reserva 20/01; estados carregando/vazio/erro exercitados. |
| ESP-04 | Front-end | PASSA | MDN + console zero A39/A96 → console/pageerror/requestfailed = 0 nos 3 viewports → visual-qa-check.mjs reprova qualquer mensagem; console-check no CI. |
| ESP-05 | Back-end/API | N/A — sem servidor/API | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-06 | Dados/BI | PASSA | ColorBrewer + ECharts/D3 (arsenal BI) → hierarquia visual, frescor e proveniência do dado → dataset versionado + teste de frescor/estrutura. Dados: recebíveis locais. |
| ESP-07 | Mobile/PWA | N/A — web sem PWA instalável | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-08 | Desktop | PASSA no gratuito integral; NÃO PASSA só no pago nomeado | Protocolo próprio `dasdezembroapp://` com fuse de privilégio `file://` desligado provado no binário, permissão negada por padrão, IPC por remetente e esquema (A159) com teste, fuses completos, matriz Windows/macOS/Linux com build e fumaça no CI, updater por Releases com sha512, release com SHA256SUMS + assinatura cosign keyless verificada + SBOM por SO e macOS ad-hoc, tudo aplicado e verificado em 2026-12-21; impossível sem pagar, nomeado com fonte em `docs/DESKTOP.md`: Authenticode Windows (certificado pago; rota gratuita SignPath Foundation exige aplicação do mantenedor) e Developer ID + notarização macOS (Apple Developer Program, US$ 99/ano) |
| ESP-09 | IoT/embarcado | N/A — sem hardware | superfície inexistente nomeada; nenhum código dessa superfície no repo |
| ESP-10 | Cloud/DevOps/SRE | PASSA | SRE Workbook + custo zero → CI completo, timeout por job, actions pinadas por SHA → .github/workflows/ci.yml + actions.lock. |
| ESP-11 | Segurança ofensiva | PASSA | OWASP WSTG + PayloadsAllTheThings → abuse cases e testes adversariais reais → testes adversarial/fuzz no CI. |
| ESP-12 | Segurança defensiva/AppSec | PASSA | OWASP CheatSheetSeries → SAST/DAST/SCA/secret-scan + canário A49 → CodeQL/Semgrep/Trivy/gitleaks/ZAP no CI. |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | LGPD + guias ANPD → minimização, base legal e limite declarado → THREAT-MODEL + textos de limite na UI. |
| ESP-14 | QA/testes todas camadas | PASSA | matriz de 51 camadas + A109 antecipatórios → cobertura com threshold, mutação, axe, visual, estados → CI: coverage/mutação/axe/visual-qa/estados. resolução ESP-14 2026-12-21: 18 linhas GAP da MATRIZ-TESTES fechadas (12 teste novo no CI, 4 evidência existente citada, 2 N/A por superfície); matriz sem GAP. |
| ESP-15 | Performance | PASSA | web.dev Core Web Vitals → budget medido (bytes/load) como ratchet → performance-budget/elevacao-ui no CI. |
| ESP-16 | Acessibilidade | PASSA | WCAG 2.2 AA + a11yproject → axe critical/serious = 0 nos 3 viewports → visual-qa-check.mjs (axe-core) reprova critical/serious. |
| ESP-17 | Código limpo/higiene | PASSA | A107 (lint/format/type/TODO/monolito) → lint+type reais no CI, TODO com dono, sem monolito >800 → CI lint/typecheck ou mypy; reauditoria higiene-codigo-limpo. |
| ESP-18 | Documentação/DX | PASSA | docs executáveis → README com uso real e limites honestos → README + docs/DESIGN.md/AUDITORIA-ESPECIALIZADA.md. |
| ESP-19 | Release/supply chain | PASSA | SLSA + SBOM CycloneDX → deps pinadas, SBOM, rollback por commit → sbom/scorecard/dependency-review no CI. |
| ESP-20 | Observabilidade/incidente | PASSA | runbook + INCIDENT-RESPONSE → erro visível com recuperação, sem falha silenciosa → estado erro exercitado no visual-qa; INCIDENT-RESPONSE.md quando há serviço. |
| ESP-21 | Dados/ML/IA | N/A — sem ML/IA | superfície inexistente nomeada; nenhum código dessa superfície no repo |

## Matriz de cobertura e cadeia referência → decisão → evidência (A108)

| Contemplado (já existia, preservado) | Inserido agora (17/12/2026) |
|---|---|
| baseline A1–A106, CI de segurança, testes, identidade própria | estado carregando real, QA visual 3 viewports com baseline, console zero provado, axe onde faltava, A107–A110 |

- Referência: arsenal §3 (design systems/a11y) + WCAG 2.2 → decisão: placeholder
  carregando acessível e gate visual-qa 1440/768/390 neste domínio (calendário fiscal de dezembro, reserva 20/01) →
  evidência: `scripts/visual-qa-check.mjs`, `tests/visual-baselines/`, CI verde do novo HEAD.
- Referência: OWASP CheatSheetSeries → decisão: erro sempre visível com recuperação,
  nunca falha silenciosa → evidência: estado erro exercitado no visual-qa.

## Arsenal 17/12/2026 — referência → decisão → evidência (29 referências, 345→374)

- mocasus/unprompted + darkroomengineering/satus → arquétipo nomeado
  "calendário fiscal de dezembro", filtro anti-genérico medido por screenshot 1440/768/390 olhado
  → evidência `tests/visual-baselines/` + folha de contato do grupo.
- style-dictionary/terrazzo + fatihaydost/brand-identity-skill →
  tokens CSS próprios como fonte única já existente; decisão de não
  adicionar compilador de token sem medição (build atual já emite os
  tokens) → evidência stylesheet do repo + identidade no screenshot.
- ubuwaits/beautiful-web-type → tipografia com prova visual nos 3
  viewports → evidência baselines desktop/tablet/mobile.
- frankxai/awesome-motion-design-agent-skills → QA de motion/interface
  pelo gate visual-qa (console zero, overflow zero, axe) → evidência
  `scripts/visual-qa-check.mjs` no CI.
- workersio/breakscale → falha observável: estado erro visível com
  recuperação, nunca falha silenciosa → evidência estado erro
  exercitado no visual-qa.
- Série/BI: cenário de antecipação em números, sem série densa.
- IA Aplicada: N/A sem IA.
- eventsourcing: recebíveis importáveis/exportáveis auditáveis, sem migrar núcleo puro.
- anchore/grype → supply chain já coberta por Trivy/SBOM no CI;
  decisão de não duplicar scanner sem ganho medido. kyverno N/A:
  sem Kubernetes. authelia ver acima/N/A sem SSO multi-serviço.
- 3D/shader (r3f-scroll-rig, glsl-studies, shader-skills, glslViewer,
  gre/gl-react, orillusion, huashu-motion) N/A: sem WebGL/shader/vídeo
  de lançamento nesta superfície; williamngan/pts contemplado como
  vocabulário geométrico onde há gráfico/radar, sem dependência nova.
- Watchlist sem licença (edge-ai-for-beginners, Qwen-SVG) NÃO usada
  como referência aprovada.

## Elevação aplicada em 2026-12-18 (ESP-01–21 + catálogo de boas práticas)

Aplicado e verificado nesta passada (sem parecer aguardando decisão):
CONTRIBUTING, CODE_OF_CONDUCT, SUPPORT, templates de issue/PR, CODEOWNERS,
ADR 0001, docs/PRODUTO, PRIVACY, SLO/ROLLBACK, release fechada por tag
SemVer com SBOM + atestação (actions por SHA), concurrency nos workflows,
ZAP fail_action, npm ci --ignore-scripts, skip link + foco visível +
movimento reduzido + CSP + lang + safe-area, teclado/lint/format
executáveis, lighthouserc CWV, editorconfig/gitattributes, robots/OG
quando há UI, dicionário de dados quando há dados. Via API: vulnerability
alerts, automated security fixes, private vulnerability reporting, secret
scanning + push protection, code scanning, branch protection
anti-force/delete, topics/homepage/descrição coerentes.
Cofre AES-GCM do estado local web (ESP-13).
N/A só por superfície inexistente, registrado no relatório do grupo 3.

## Resolução integral ESP-08 em 2026-12-21

Ordem de Manoel: tudo integral, nada pela metade, gratuito sempre.
Fechado nesta passada: interface por protocolo próprio
`dasdezembroapp://` com o fuse de privilégio extra de `file://`
desligado e provado no binário empacotado nos 3 SOs, matriz
Windows/macOS/Linux de build e fumaça no CI, alvos NSIS/portable,
dmg/zip e AppImage/deb, release com SHA256SUMS, assinatura cosign
keyless verificada, SBOM por SO e proveniência, macOS com
assinatura ad-hoc. O que resta é só o impossível sem pagar,
nomeado com fonte em `docs/DESKTOP.md`: Authenticode e
notarização. Sem prazo escondido e sem PARCIAL disfarçado.

## Passada ESP-08 a ESP-14 de 2026-12-26 (baseline A179)

Aqui quem manda é o calendário fiscal. O acerto do regime de caixa do
Simples Nacional na competência de dezembro/2026, pelo art. 144-C da
Resolução CGSN nº 196/2026, depende de uma fronteira de data gravada
em src/lib/core.ts: DATA_CORTE em 2026-12-31 e VENCIMENTO_DAS em
2027-01-20. A função ehAcerto resume a regra inteira: recebível sem
data de recebimento, ou recebido depois do corte, entra no acerto;
recebido até 31/12 sai do acerto e entra na base de dezembro. Errar
essa fronteira por um dia muda o DAS extra e a reserva de janeiro,
por isso a revisão desta passada foi montada como conferência de
conta, item a item:

1. Anexo e faixa: a faixa sai do RBT12 contra o teto de cada faixa do
   anexo escolhido em src/lib/anexos.ts, e a alíquota efetiva combina
   alíquota nominal em pontos-base com a parcela a deduzir, tudo em
   centavos inteiros, sem ponto flutuante decidindo centavo.
2. Alíquota manual e ajustes: quando a empresa informa a alíquota, ela
   prevalece sobre a tabela e o relatório declara a origem; ajustes de
   faixa são limitados a 30 registros e os recebíveis a 2000, com
   valor máximo de R$ 4.800.000,00 por recebível.
3. Reserva: a falta para reservar é o DAS com acerto menos a reserva
   atual, nunca abaixo de zero, e a reserva por dia arredonda a falta
   para cima pelos dias restantes até o vencimento.
4. Exemplo conferido no teste de transição: recebível de R$ 10.000,00
   com vencimento em 15/01/2027, empresa no anexo I, RBT12 de
   R$ 300.000,00 e alíquota manual de 600 pontos-base. Sem recebimento,
   o acerto soma os R$ 10.000,00 inteiros e o DAS com acerto supera o
   DAS sem acerto. Recebido em 20/12/2026, o acerto zera, a base sem
   acerto recebe os R$ 10.000,00 e o DAS extra fica em zero.

Revisão por tipo de mudança (ESP-12, SSDF PW.7): tabela de anexo,
faixa, alíquota ou regra do acerto pede leitura humana contra a fonte
datada e teste no núcleo com valor conferido em centavos, como no
exemplo acima. Mudança em IPC ou no processo main pede o teste de
segurança do IPC, e dependência nova só entra depois de auditoria. O
CI roda eslint, design-lint, typecheck, cobertura do vitest, build do
Electron para três sistemas, gitleaks, Trivy, scorecard e ZAP na
demonstração, além do mutation-check próprio em scripts.

Na triagem, três lacunas foram fechadas nesta ordem. O registro do
art. 37 no PRIVACY.md não nomeava o que o aplicativo guarda, e agora
lista nome da empresa, anexo, receita bruta acumulada, reserva atual
e cada recebível com cliente, descrição, valor, vencimento e data de
recebimento, em JSON local com permissão 0600. O orçamento de erro do
docs/SLO.md ganhou consequência declarada para o estouro. E o processo
main do Electron não recusava erro de certificado de forma explícita:
electron/main.ts passou a responder callback(false) no evento
certificate-error, sem ignore-certificate-errors, com trava no teste
de transição do recebível, que lê o main e reprova qualquer aceite.

| Disciplina | Veredito | Evidência neste repositório |
| --- | --- | --- |
| ESP-08 | PASSA | recusa de erro de certificado TLS em electron/main.ts |
| ESP-09 | N/A | nenhum firmware ou dispositivo, é cálculo fiscal local |
| ESP-10 | PASSA | consequência do estouro escrita em docs/SLO.md |
| ESP-11 | N/A | desktop local e demonstração estática, sem servidor próprio |
| ESP-12 | PASSA | conferência de conta item a item descrita acima |
| ESP-13 | PASSA | registro do art. 37 com recebíveis no PRIVACY.md |
| ESP-14 | PASSA | transição do recebível no corte de 31/12/2026 testada |
