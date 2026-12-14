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
