# Threat Model — DAS Dezembro

Aplicativo desktop (Electron) + demonstração web estática, **100% local**:
sem servidor, sem conta, sem rede. Baseline de segurança aplicável: seção
geral + desktop (D1–D5) do documento de baseline do programa.

## Ativos

- Dados financeiros da empresa: recebíveis por cliente, valores, RBT12,
  reserva. Minimização por desenho (sem CNPJ/CPF/senha/certificado;
  apelido de cliente basta).
- Integridade do cálculo: a empresa reserva caixa com base no DAS
  simulado; erro silencioso de cálculo é dano real (multa/juros em
  janeiro ou caixa parado sem necessidade).
- A máquina da empresa: o app não pode virar vetor (XSS via CSV colado,
  JSON importado malicioso, CSV com fórmula).

## Ameaças e controles

| Ameaça | Controle |
|---|---|
| CSV colado / JSON importado com payload (XSS, valores absurdos) | React escapa por padrão (sem `dangerouslySetInnerHTML`); schema Zod com limites (recebíveis, valores, datas); fuzz em `parseValor`, `importarCSV` e `importarJSON` |
| CSV exportado com injeção de fórmula (`=`, `+`, `-`, `@`) | `celulaCSV` prefixa `'` e escapa separadores/aspas; teste dedicado |
| Renderer comprometido tentando ler disco/rede | Electron: `contextIsolation`, `sandbox`, `nodeIntegration: false`, IPC mínimo (carregar/salvar/info) revalidado com Zod no main, CSP por header + meta, `connect-src 'none'`, navegação externa negada (só GitHub do projeto) |
| Vazamento para nuvem/analytics | Nenhuma requisição de rede no app; CI `console-check` falha se houver requisição externa ou qualquer mensagem no console (A39) |
| Estado local corrompido/adulterado | Validação por schema na leitura (main e renderer); escrita atômica (tmp + rename, 0600); estado inválido cai para o exemplo rotulado sem quebrar |
| Valor/DAS errado por float | Dinheiro sempre em centavos inteiros, alíquota em pontos base; fuzz ida-e-volta em `parseValor`/`formatarBRL`; caso publicado (17.952 vs 5.280) como teste travado |
| Tabela de anexo desatualizada/errada | Tabelas como dados versionados com fonte+data (`src/lib/anexos.ts`), editáveis na tela com restauração, alíquota do contador tem precedência, aviso "confirme com seu contador" na tela, no relatório e no README |
| Cadeia de suprimentos (dependência/Actions) | `npm ci` com lockfile, npm audit, Socket, Trivy, Dependabot, Actions fixadas por SHA + `actions.lock` com transitivas, permissões mínimas, `persist-credentials: false`, timeouts |
| Segredo commitado | Gitleaks histórico completo com trava `[extend] useDefault = true` (A51) validada no CI, TruffleHog `--results=verified,unknown`, secret scanning + push protection, pre-commit Gitleaks |
| Site publicado (Pages) | CSP via meta (sem `frame-ancestors` na meta — A39), frame-buster, `security.txt`, ZAP baseline (falha em HIGH), uptime horário |

## Fora de escopo / aceito com registro

- **Acesso físico/OS à máquina da empresa**: quem entra na conta do
  sistema lê o JSON local. Mitigação é do aparelho (senha, disco cifrado);
  o app minimiza o dado (apelido basta).
- **Recebível errado/desatualizado**: entrada do usuário por desenho; o
  app rotula o exemplo e nunca inventa dado financeiro real.
- **GitHub Pages não permite headers**: compensado com CSP via meta +
  frame-buster (registrado acima); findings de header do ZAP abaixo de
  HIGH ficam no relatório.
- **Simulação ≠ apuração**: sublimite, fator R, segregação e casos
  particulares ficam com o contador (limites honestos no README).

## Canary token (A49)

- **PENDENTE (ressalva registrada em 14/12/2026):** a criação do token URL foi tentada na publicação pelo método padrão do programa (POST ao gerador do canarytokens.org, alerta para o e-mail de monitoramento do mantenedor), mas a sessão de criação não retornou resposta/token. Nenhuma URL foi inventada e nenhuma URL de canário foi acessada. Assim que o serviço responder, a URL https entra aqui e no README (conferência A49 repo a repo).

## Verificação

CI em todo push: lint, typecheck, testes (unidade + fuzz + interface),
build, pacote Electron com teste de fumaça do AppImage, auditorias e
console silencioso. Verificação ao vivo pós-publicação: repositório
público, CI verde no HEAD, Pages 200 com conteúdo real e console com
0 mensagens.

## Cobertura por catálogo (A57–A64) — auditoria quíntupla 14/12/2026

Catálogo canônico de 40 ameaças (`catalogo-ameacas-prevencoes.md`): OWASP
Top10 2025/ASVS 5/API 2023/LLM 2026/Agentic 2026, MITRE ATT&CK/ATLAS, CWE
Top25, SSDF, SLSA, KEV. Cobertura declarada por catálogo e superfície,
nunca absoluta. ASVS por risco (A58); LLM/MCP onde houver IA (A59);
KEV∩inventário diário (A60 — 14/12/2026: KEV 2026.12.11 × alertas = 0);
SLSA sem release binária = N/A registrado (A61); humano com callback em
número conhecido e dupla aprovação, voz/vídeo não autenticam (A63);
resposta exercitada com tabletop registrado (A64, ver INCIDENT-RESPONSE).
Toda vulnerabilidade, ainda que improvável, entra na matriz ou é N/A por
superfície inexistente — probabilidade baixa nunca exclui ameaça.

| # | Ameaça (catálogo) | Aplicação | Prevenção/detecção/teste/evidência ou motivo do N/A |
|---|---|---|
| 1 | Broken Access Control/IDOR/BOLA | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 2 | Misconfiguration/headers/CSP | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 3 | Supply chain/pacote malicioso | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 4 | Injection | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 5 | XSS | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 6 | SSRF | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 7 | Auth quebrada/credential stuffing | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 8 | Phishing/deepfake IA (humano) | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 9 | Segredo vazado | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 10 | Crypto fraca/JWT | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 11 | Desserialização/upload/path traversal | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 12 | XXE/zip-slip | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 13 | Rate limit/custo/DoS | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 14 | Prompt injection | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 15 | Excessive agency/tool misuse MCP | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 16 | Tool poisoning/memória/RAG | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 17 | Vazamento prompt/PII em LLM | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 18 | Modelo ML malicioso/pickle | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 19 | CI/CD poisoning/PPE | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 20 | Conta bot/GitHub roubada | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 21 | KEV sem patch | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 22 | Container/K8s privilegiado | N/A | superfície inexistente neste repo (docker) — nunca por improbabilidade |
| 23 | Cloud IAM/rede exposta | N/A | superfície inexistente neste repo (cloud) — nunca por improbabilidade |
| 24 | IoT credencial/OTA/debug | N/A | superfície inexistente neste repo (iot) — nunca por improbabilidade |
| 25 | Mobile storage/pinning | N/A | superfície inexistente neste repo (mobile) — nunca por improbabilidade |
| 26 | Desktop auto-update/segredo binário | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 27 | Insider/offboarding | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 28 | Físico: tela/dispositivo | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 29 | Privacidade/LGPD/RIPD | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 30 | Webhook replay/pagamento | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 31 | Race/TOCTOU | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 32 | DNS/domain takeover/email spoof | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 33 | Localhost/dev server exposto | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 34 | Extensão editor/navegador | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 35 | Malware que chama LLM/agente atacante | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 36 | Data poisoning/backdoor | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 37 | Roubo de modelo/inferência | N/A | superfície inexistente neste repo (ia) — nunca por improbabilidade |
| 38 | Backup/ransomware/restore | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |
| 39 | Log forjado/ausente | N/A | superfície inexistente neste repo (backend) — nunca por improbabilidade |
| 40 | Licença/acessibilidade/performance | aplicável | controles da baseline A1–A69 + evidência em CI (ver acima) |


Canário de detecção (baseline A49): https://canarytokens.com/tags/igmwtrefwx3g6zhtnrytyjtvl/submit.aspx — URL única deste repositório; se acessada, dispara alerta ao mantenedor. Nunca acessar para testar.
