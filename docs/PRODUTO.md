# Produto: DAS Dezembro

Simulador local do acerto do regime de caixa do Simples Nacional em dezembro/2026 (Resolução CGSN 196/2026): importa recebíveis, calcula o DAS com e sem acerto e a reserva para 20/01/2027: 100% local, grátis, em pt-BR.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST, A131)

North Star registrada nesta seção: empresas do Simples no regime de caixa que calcularam a reserva do DAS de dezembro com o acerto antes de 20/01/2027. É definição registrada a partir da dor e das funcionalidades reais deste repositório, sem telemetria afirmada e sem número de uso inventado.

Resultado buscado, ligado à North Star: O caixa de janeiro deixa de ser surpresa: a empresa sabe quanto do DAS vem de venda ainda não recebida e reserva a tempo.

Oportunidades, a partir da dor real:

1. A Resolução CGSN 196/2026 soma à base de dezembro tudo que foi vendido e não recebido até 31/12/2026, inclusive parcela a vencer.
2. O DAS vence em 20/01/2027 sem parcelamento do acerto, quando o caixa correspondente ainda não entrou.
3. Recebível espalhado em planilha não mostra concentração por cliente nem horizonte de vencimento para cobrar quem importa.

Soluções comparadas:

| Solução | Veredito | Motivo |
|---|---|---|
| Simulador local que importa recebíveis, classifica cada um, calcula DAS com e sem acerto e a reserva por dia (adotada) | Adotada | Responde quanto reservar e de onde vem o acerto, sem dado financeiro sair da máquina. |
| Aviso genérico de que dezembro terá acerto, sem cálculo | Descartada | Alerta sem valor não vira reserva e a empresa continua descobrindo em janeiro. |
| Apuração oficial e transmissão da declaração | Descartada | É função do PGDAS e do contador; prometer isso criaria risco fiscal e falsa oficialidade. |
| Cobrança automática dos clientes com recebível no acerto | Adiada | Mexer na relação comercial exige consentimento e canal próprio; primeiro a concentração já orienta a cobrança manual. |

Teste de suposição: Suposição: mostrar a reserva por dia entre 31/12 e o vencimento torna o valor acionável. Teste: com exemplos de recebíveis, pedir que o gestor diga quanto guardaria por semana e de qual cliente cobraria primeiro. Limiar declarado como hipótese: pelo menos 8 em 10 respondem com valor e cliente coerentes com a concentração exibida. Abaixo disso, a reserva diária e a concentração são reorganizadas.

## Classificação de Kano (A158)

Origem declarada: hipótese registrada a partir do README e das funcionalidades reais do repositório, sem amostra de clientes e sem coeficiente de satisfação ou de insatisfação inventado. Coeficiente só entra quando houver o par de perguntas funcional e disfuncional aplicado a amostra real. Regra: funcionalidade Obrigatória incompleta reprova o lançamento; Indiferente ou Reversa não entram sem justificativa registrada.

| Funcionalidade | Classe de Kano | Justificativa |
|---|---|---|
| Classificação de cada recebível quanto ao acerto de 31/12/2026 | Obrigatória | Classificar errado muda a base e a reserva. |
| DAS com e sem acerto lado a lado | Obrigatória | Sem o contraste, o tamanho do acerto fica invisível. |
| Aviso de que não apura o DAS oficial e de confirmar com o contador | Obrigatória | Evita pagamento por simulador em vez da guia oficial. |
| Reserva para 20/01/2027 total e por dia | Unidimensional | Quanto mais acionável o valor, maior a chance de reservar de fato. |
| Alerta de faixa do anexo e de limite do Simples com RBT12 projetado | Unidimensional | Antecipa mudança de alíquota proporcionalmente à projeção. |
| Cenário de antecipação de recebimento até 31/12 | Atrativa | Mostra que antecipar fecha o buraco de caixa mesmo sem mudar o DAS, insight não óbvio. |
| Relatório para o contador e backup JSON reimportável | Atrativa | Leva a simulação à conversa certa sem redigitar recebível. |
| Tema festivo de fim de ano na interface | Indiferente | Não altera reserva nem cobrança. |
| Envio dos recebíveis para nuvem para sincronizar | Reversa | Dado financeiro da empresa fora da máquina quebra a promessa local. |
