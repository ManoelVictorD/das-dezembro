# Privacidade — DAS Dezembro

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Registro das operações de tratamento (art. 37 da LGPD, 2026-12-26)

Quem trata é a empresa que instala o aplicativo. Operação: guardar
nome da empresa, anexo, receita bruta acumulada, reserva atual e a
lista de recebíveis (cliente, descrição, valor, vencimento e data de
recebimento) para calcular o DAS de dezembro com e sem o acerto.
Finalidade: planejar a reserva de janeiro no regime de caixa. Base
legal: legítimo interesse da empresa na própria gestão fiscal, com
dado que ela mesma lança. Compartilhamento: nenhum pelo
aplicativo; o estado fica em JSON local com permissão 0600 e a única
rede é a checagem de atualização nas Releases do GitHub, sem dado do
estado. Retenção: até a empresa apagar o estado ou desinstalar.
Cliente do recebível pode ser pessoa física, por isso o nome fica só
na máquina dela e nunca entra em relatório enviado a terceiros.
