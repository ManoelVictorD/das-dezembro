# SLO e recuperação — DAS Dezembro

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Orçamento de erro e consequência (ESP-10, 2026-12-26)

O momento crítico deste produto é dezembro: a empresa precisa saber
quanto reservar para o DAS de 20 de janeiro. SLO: 99% das
verificações horárias da demonstração em 30 dias e, no aplicativo
desktop, abertura e cálculo corretos com a tabela de anexos vigente
na versão instalada. Orçamento: 1% das verificações da janela.
Estourado, param anexo novo, cenário novo e redesenho: só entra
correção urgente nomeada pelo mantenedor (acerto calculado errado,
recebível que some do estado) e correção de segurança, até sete
dias seguidos verdes. Quem declara e libera é o mantenedor.
Reserva necessária calculada menor que a devida não consome
orçamento: é incidente, porque a empresa chega em janeiro sem caixa.
