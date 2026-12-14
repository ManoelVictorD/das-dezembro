# Teste adversário — DAS Dezembro

Casos exercitados nos testes automatizados (unidade + fuzz + interface):

| # | Ataque/entrada hostil | Resultado esperado |
|---|---|---|
| 1 | CSV com milhares de linhas / linhas gigantes | Limite de 2.000 recebíveis e 5 MB, sem travar |
| 2 | Valor `99999999,00`, negativo, texto | Recusado (`null`), sem overflow |
| 3 | JSON importado com valor/data fora do limite | Recusado pelo schema, estado atual preservado |
| 4 | Cliente chamado `=2+2` exportado em CSV | Célula neutralizada com `'` (sem fórmula) |
| 5 | Nome de cliente com HTML/script | React escapa; CSP `connect-src 'none'` |
| 6 | Recebido depois de 31/12 disfarçado de recebido | Continua no acerto (regra do corte) |
| 7 | Reserva maior que o DAS | Falta reservar = 0, nunca negativa |
| 8 | Alíquota manual absurda (>100%) | Recusada no parse e no schema |
| 9 | Estado local corrompido | Cai para o exemplo rotulado, tela não quebra |
| 10 | Fuzz em parse de valor/CSV/JSON | Nunca lança exceção; DAS com acerto ≥ sem acerto |
