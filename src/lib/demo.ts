// Demonstração = EXEMPLO PUBLICADO da análise de mercado de 12/12/2026,
// rotulado como exemplo na tela: base de R$ 50.000 recebidos em dezembro +
// R$ 120.000 a receber (não recebidos até 31/12/2026) → DAS de R$ 17.952
// com o acerto contra R$ 5.280 sem o acerto. A alíquota efetiva do exemplo
// é 10,56% (5.280 / 50.000 = 17.952 / 170.000) e entra como alíquota
// informada, para o caso de teste reproduzir os números publicados.
// Empresa e clientes são fictícios.
import type { Estado } from './core';

export function estadoDemo(): Estado {
  return {
    versao: 1,
    empresa: 'Prestadora Exemplo LTDA (exemplo)',
    anexo: 'III',
    rbt12Centavos: 900_000_00,
    aliquotaManualBps: 1056,
    outraReceitaRecebidaCentavos: 50_000_00,
    reservaAtualCentavos: 6_000_00,
    ajustesTabela: [],
    recebiveis: [
      { id: 'demo-1', cliente: 'Cliente Exemplo A', descricao: 'Contrato mensal — parcela de dezembro', valorCentavos: 45_000_00, vencimento: '2026-12-20', recebidoEm: null },
      { id: 'demo-2', cliente: 'Cliente Exemplo B', descricao: 'Projeto entregue em novembro, 2ª parcela', valorCentavos: 35_000_00, vencimento: '2027-01-15', recebidoEm: null },
      { id: 'demo-3', cliente: 'Cliente Exemplo C', descricao: 'Consultoria — parcela 3 de 6', valorCentavos: 25_000_00, vencimento: '2027-02-10', recebidoEm: null },
      { id: 'demo-4', cliente: 'Cliente Exemplo A', descricao: 'Suporte avulso vencido', valorCentavos: 15_000_00, vencimento: '2026-12-05', recebidoEm: null },
    ],
  };
}

export function estadoVazio(): Estado {
  return {
    versao: 1, empresa: '', anexo: 'III', rbt12Centavos: 0,
    aliquotaManualBps: null, outraReceitaRecebidaCentavos: 0,
    reservaAtualCentavos: 0, recebiveis: [], ajustesTabela: [],
  };
}
