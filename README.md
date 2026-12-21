# DAS Dezembro

**Sua empresa do Simples no regime de caixa paga em janeiro o imposto de
tudo que vendeu e não recebeu até 31/12/2026.** O DAS Dezembro importa os
recebíveis, calcula o DAS de dezembro **com e sem o acerto** e mostra
quanto reservar para **20/01/2027** — antes de janeiro chegar.
**100% local, gratuito, em pt-BR.** A única rede do app empacotado é a checagem de atualização
nas Releases do GitHub, sem dado do usuário; dado financeiro da empresa nunca sai da máquina.

▶ **Demonstração no navegador:** https://manoelvictord.github.io/das-dezembro/
(exemplo publicado rotulado, fica só no seu navegador)

## Captura de tela

![Captura de tela da interface do projeto](tests/visual-baselines/desktop.png)

## A dor

ME/EPP optante pelo **regime de caixa** no Simples Nacional só pagava DAS
sobre o que efetivamente recebia. A **Resolução CGSN nº 196/2026** (DOU de
24/11/2026) criou o **art. 144-C**: na competência de **dezembro/2026**,
tudo que foi vendido/prestado e **não recebido até 31/12/2026** — inclusive
parcela ainda não vencida — soma à base do DAS de dezembro, que vence em
**20/01/2027, sem parcelamento do acerto**.

No exemplo publicado na análise que originou este projeto: base de
**R$ 50.000 recebidos + R$ 120.000 a receber = DAS de R$ 17.952**, contra
**R$ 5.280** sem o acerto — **R$ 12.672 a mais** para reservar, sem o caixa
correspondente ter entrado. Quem descobre isso em janeiro, descobre tarde.

> **Aviso:** este é um simulador local de reserva de caixa. Ele **não
> apura o DAS oficial**, não transmite declaração e não substitui o
> contador. **Confirme com seu contador** antes de pagar.

## O que o DAS Dezembro faz

- **Importa recebíveis em CSV** — `cliente;descricao;valor;vencimento;recebido_em`
  (colado ou arquivo; aceita `,` como separador e coluna `recebido` sim/não),
  ou cadastro manual um a um.
- **Classifica cada recebível** — recebido em dezembro (base normal),
  recebido antes de dezembro (fora da base) ou **entra no acerto**
  (não recebido até 31/12/2026, vencido ou a vencer).
- **DAS com e sem acerto** — pela alíquota efetiva da tabela do anexo
  (I a V) com o seu RBT12, ou pela **alíquota informada pelo contador**
  (tem precedência, como no exemplo publicado: 10,56%).
- **Reserva para 20/01/2027** — quanto falta reservar além do que já está
  guardado e quanto isso dá por dia entre 31/12 e o vencimento.
- **Alerta de faixa e de limite** — projeção de RBT12 com o acerto,
  mudança de faixa do anexo e risco de passar do limite de
  R$ 4.800.000,00 do Simples.
- **Cenário de antecipação** — receber X% do acerto até 31/12 não muda o
  DAS (recebido e acerto entram na mesma base), mas fecha o buraco de
  caixa; o app mostra quanto ainda faltaria reservar de outras fontes.
- **Concentração do acerto** — por cliente e por horizonte de vencimento
  (vencido, janeiro/2027, fevereiro em diante), para cobrar quem importa.
- **Relatório para o contador** em texto, exportação CSV dos recebíveis,
  backup JSON reimportável e impressão.

## Tabelas como dados versionados e editáveis

As alíquotas dos Anexos I–V vivem em
[`src/lib/anexos.ts`](src/lib/anexos.ts), com fonte e data de conferência:
**Lei Complementar nº 123, de 14 de dezembro de 2006, Anexos I a V, com a
redação da Lei Complementar nº 155, de 27 de outubro de 2016** (conferido
em 14/12/2026). A fórmula da alíquota efetiva é a do art. 18, § 1º-A, da
LC 123/2006: `(RBT12 × alíquota nominal − parcela a deduzir) / RBT12`.
Na tela, a tabela do anexo escolhido é **editável** (alíquota nominal e
parcela a deduzir por faixa); o ajuste fica salvo só no seu aparelho e
pode ser restaurado ao original com um clique.

## Como usar

### Demonstração web (sem instalar nada)

Abra https://manoelvictord.github.io/das-dezembro/ — já vem com o exemplo
publicado (R$ 50.000 + R$ 120.000 → DAS de R$ 17.952) rotulado como
exemplo. Apague, importe seu CSV e simule. Os dados ficam no
`localStorage` do seu navegador.

### Aplicativo desktop (Electron — Linux, Windows, macOS)

```bash
npm ci
npm run build
npm start          # abre o app desktop
npm run dist       # gera AppImage + .deb (Linux) em release/
```

No desktop, os dados vivem num único arquivo JSON na pasta de dados do
usuário (escrita atômica, permissão 0600), validado por schema a cada
leitura e escrita no processo main. O renderer nunca toca o disco
diretamente e a única rede do app empacotado é a checagem de atualização nas Releases do GitHub, sem dado do usuário.

### Desenvolvimento

```bash
npm ci
npm run dev        # Vite em http://127.0.0.1:5173
npm test           # Vitest (unidade, fuzz e interface)
npm run lint       # ESLint
npm run typecheck  # TypeScript strict
npm run build      # Electron + Vite
```

## Privacidade e segurança

- Sem conta, sem nuvem, sem analytics, sem telemetria: CSP
  `connect-src 'none'` e o CI falha se o app tentar qualquer requisição
  externa ou emitir qualquer mensagem no console.
- Electron com `contextIsolation`, `sandbox`, `nodeIntegration: false`,
  IPC mínimo revalidado com Zod no processo main.
- CSV exportado neutraliza injeção de fórmula; CSV/JSON importados são
  tratados como entrada hostil (limites, schema, fuzz nos testes).
- Detalhes em [SECURITY.md](SECURITY.md) e [THREAT-MODEL.md](THREAT-MODEL.md).

## Limites honestos

- Não calcula DAS de outras competências, não trata sublimite de
  ICMS/ISS, fator R, atividades concomitantes nem receitas segregadas:
  para esses casos, use a alíquota efetiva informada pelo contador.
- A classificação do acerto segue a regra citada (não recebido até
  31/12/2026); casos particulares (cancelamento, devolução, inadimplência
  reconhecida) são decisão do contador, não do app.

## Canary token (A49)

Pendente com ressalva registrada em 14/12/2026: a criação do token URL
foi tentada na publicação e o serviço não retornou token; nenhuma URL foi
inventada. Detalhes em [THREAT-MODEL.md](THREAT-MODEL.md).

## Licença

MIT — veja [LICENSE](LICENSE). Feito por Manoel Victor Duarte.


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).


Canário de detecção (baseline A49): https://canarytokens.com/tags/igmwtrefwx3g6zhtnrytyjtvl/submit.aspx — URL única deste repositório; se acessada, dispara alerta ao mantenedor. Nunca acessar para testar.
