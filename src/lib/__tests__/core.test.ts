import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  acertoPorCliente, acertoPorVencimento, aliquotaEfetivaBps, aplicarAliquota,
  calcular, celulaCSV, cenarioAntecipacao, dataValida, diasEntre, ehAcerto,
  exportarCSV, faixaDoRbt12, formatarBRL, formatarData, formatarPercentual,
  importarCSV, parseData, parsePercentual, parseValor, recebidoEmDezembro,
  relatorioContador, tabelaComAjustes, type Estado, type Recebivel,
} from '../core';
import { ANEXOS } from '../anexos';
import { estadoDemo, estadoVazio } from '../demo';
import { importarJSON } from '../validate';

function recebivel(parcial: Partial<Recebivel> = {}): Recebivel {
  return { id: 'r1', cliente: 'Cliente A', descricao: 'Parcela', valorCentavos: 100000, vencimento: '2027-01-15', recebidoEm: null, ...parcial };
}
function estado(parcial: Partial<Estado> = {}): Estado {
  return { ...estadoVazio(), anexo: 'III', rbt12Centavos: 90000000, ...parcial };
}

describe('caso de teste publicado (análise 12/12/2026)', () => {
  it('50 mil recebidos + 120 mil a receber = DAS 17.952 vs 5.280', () => {
    const r = calcular(estadoDemo());
    expect(r.baseSemAcertoCentavos).toBe(5000000);
    expect(r.acertoCentavos).toBe(12000000);
    expect(r.baseComAcertoCentavos).toBe(17000000);
    expect(r.dasSemAcertoCentavos).toBe(528000);
    expect(r.dasComAcertoCentavos).toBe(1795200);
    expect(r.dasExtraCentavos).toBe(1267200);
    expect(r.aliquotaBps).toBe(1056);
  });
  it('reserva do exemplo: falta 11.952 com 6.000 reservados', () => {
    const r = calcular(estadoDemo());
    expect(r.reservaNecessariaCentavos).toBe(1795200);
    expect(r.faltaReservarCentavos).toBe(1195200);
    expect(r.reservaPorDiaCentavos).toBe(Math.ceil(1195200 / 20));
  });
  it('reserva por dia arredonda para cima quando a falta não divide exato (mutação onda 10)', () => {
    const r = calcular({ ...estadoDemo(), reservaAtualCentavos: 600001 });
    expect(r.faltaReservarCentavos).toBe(1195199);
    expect(r.reservaPorDiaCentavos).toBe(59760);
  });
  it('acerto do exemplo separa vencido de a vencer', () => {
    const r = calcular(estadoDemo());
    expect(r.acertoVencidoCentavos).toBe(6000000);
    expect(r.acertoAVencerCentavos).toBe(6000000);
  });
});

describe('parseValor / formatarBRL', () => {
  it('formatos brasileiros', () => {
    expect(parseValor('1.234,56')).toBe(123456);
    expect(parseValor('R$ 50.000,00')).toBe(5000000);
    expect(parseValor('1234.56')).toBe(123456);
    expect(parseValor('120000')).toBe(12000000);
    expect(parseValor('0,05')).toBe(5);
    expect(parseValor('7,5')).toBe(750);
  });
  it('recusa inválidos e overflow', () => {
    for (const v of ['', 'abc', '-10,00', '1,234', 'R$', '1.2.3,4', '99999999,00']) {
      expect(parseValor(v)).toBeNull();
    }
  });
  it('formata', () => {
    expect(formatarBRL(1795200)).toBe('R$ 17.952,00');
    expect(formatarBRL(0)).toBe('R$ 0,00');
    expect(formatarBRL(-150)).toBe('-R$ 1,50');
  });
  it('fuzz ida e volta', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 10000000 }), (c) => parseValor(formatarBRL(c)) === c), { numRuns: 300 });
  });
  it('fuzz nunca lança', () => {
    fc.assert(fc.property(fc.string({ maxLength: 40 }), (s) => {
      const r = parseValor(s);
      return r === null || (Number.isSafeInteger(r) && r >= 0);
    }), { numRuns: 500 });
  });
});

describe('percentual', () => {
  it('parse e formato', () => {
    expect(parsePercentual('10,56')).toBe(1056);
    expect(parsePercentual('10.56%')).toBe(1056);
    expect(parsePercentual('6')).toBe(600);
    expect(formatarPercentual(1056)).toBe('10,56%');
  });
  it('recusa fora da faixa', () => {
    expect(parsePercentual('101')).toBeNull();
    expect(parsePercentual('-1')).toBeNull();
    expect(parsePercentual('abc')).toBeNull();
  });
});

describe('datas', () => {
  it('valida e converte', () => {
    expect(dataValida('2026-12-31')).toBe(true);
    expect(dataValida('2026-02-30')).toBe(false);
    expect(parseData('31/12/2026')).toBe('2026-12-31');
    expect(parseData('2027-01-20')).toBe('2027-01-20');
    expect(parseData('32/01/2027')).toBeNull();
    expect(formatarData('2027-01-20')).toBe('20/01/2027');
  });
  it('31/12/2026 → 20/01/2027 são 20 dias', () => {
    expect(diasEntre('2026-12-31', '2027-01-20')).toBe(20);
  });
});

describe('tabelas dos anexos', () => {
  it('cinco anexos, seis faixas, tetos crescentes até 4,8 mi', () => {
    expect(ANEXOS).toHaveLength(5);
    for (const anexo of ANEXOS) {
      expect(anexo.faixas).toHaveLength(6);
      expect(anexo.faixas[5].tetoRbt12Centavos).toBe(480000000);
      for (let i = 1; i < 6; i += 1) expect(anexo.faixas[i].tetoRbt12Centavos).toBeGreaterThan(anexo.faixas[i - 1].tetoRbt12Centavos);
    }
  });
  it('faixa pelo RBT12', () => {
    const anexoI = ANEXOS[0];
    expect(faixaDoRbt12(anexoI, 18000000).indice).toBe(0);
    expect(faixaDoRbt12(anexoI, 18000001).indice).toBe(1);
    expect(faixaDoRbt12(anexoI, 999999999).indice).toBe(5);
  });
  it('alíquota efetiva Anexo I, RBT12 360 mil: (360000×7,3%−5940)/360000', () => {
    const bps = aliquotaEfetivaBps(ANEXOS[0], 36000000);
    expect(bps).toBe(Math.round(((36000000 * 730 - 594000 * 10000) / 36000000)));
    expect(formatarPercentual(bps)).toBe('5,65%');
  });
  it('RBT12 zero usa alíquota da primeira faixa', () => {
    expect(aliquotaEfetivaBps(ANEXOS[2], 0)).toBe(600);
  });
  it('ajuste editável muda a tabela sem tocar no original', () => {
    const ajustada = tabelaComAjustes([{ anexo: 'I', faixa: 0, aliquotaNominalBps: 500, parcelaDeduzirCentavos: 100 }]);
    expect(ajustada[0].faixas[0].aliquotaNominalBps).toBe(500);
    expect(ANEXOS[0].faixas[0].aliquotaNominalBps).toBe(400);
  });
  it('aplicarAliquota arredonda ao centavo', () => {
    expect(aplicarAliquota(17000000, 1056)).toBe(1795200);
    expect(aplicarAliquota(1, 5000)).toBe(1);
    expect(aplicarAliquota(0, 1056)).toBe(0);
  });
});

describe('classificação do recebível', () => {
  it('não recebido entra no acerto, mesmo a vencer em 2027', () => {
    expect(ehAcerto(recebivel({ vencimento: '2027-06-01' }))).toBe(true);
  });
  it('recebido depois de 31/12 também é acerto', () => {
    expect(ehAcerto(recebivel({ recebidoEm: '2027-01-10' }))).toBe(true);
  });
  it('recebido em dezembro não é acerto e entra na base', () => {
    const r = recebivel({ recebidoEm: '2026-12-10' });
    expect(ehAcerto(r)).toBe(false);
    expect(recebidoEmDezembro(r)).toBe(true);
    expect(calcular(estado({ recebiveis: [r] })).baseSemAcertoCentavos).toBe(100000);
  });
  it('recebido antes de dezembro fica fora da base', () => {
    const r = recebivel({ recebidoEm: '2026-11-10' });
    expect(calcular(estado({ recebiveis: [r] })).baseComAcertoCentavos).toBe(0);
  });
});

describe('calcular', () => {
  it('estado vazio zera tudo', () => {
    const r = calcular(estadoVazio());
    expect(r.dasComAcertoCentavos).toBe(0);
    expect(r.faltaReservarCentavos).toBe(0);
  });
  it('reserva maior que o DAS não gera falta negativa', () => {
    const r = calcular(estado({ outraReceitaRecebidaCentavos: 100000, reservaAtualCentavos: 99999999 }));
    expect(r.faltaReservarCentavos).toBe(0);
    expect(r.reservaPorDiaCentavos).toBe(0);
  });
  it('alíquota manual tem precedência sobre a tabela', () => {
    const r = calcular(estado({ aliquotaManualBps: 1000, outraReceitaRecebidaCentavos: 1000000 }));
    expect(r.aliquotaOrigem).toBe('manual');
    expect(r.dasSemAcertoCentavos).toBe(100000);
  });
  it('sem manual, usa tabela do anexo', () => {
    expect(calcular(estado()).aliquotaOrigem).toBe('tabela');
  });
  it('alerta de mudança de faixa e de limite', () => {
    const r = calcular(estado({ rbt12Centavos: 170000000, outraReceitaRecebidaCentavos: 20000000 }));
    expect(r.mudaDeFaixa).toBe(true);
    const r2 = calcular(estado({ rbt12Centavos: 479000000, outraReceitaRecebidaCentavos: 20000000 }));
    expect(r2.passaLimiteSimples).toBe(true);
  });
  it('fuzz: DAS com acerto nunca menor que sem acerto', () => {
    fc.assert(fc.property(
      fc.array(fc.record({ valor: fc.integer({ min: 0, max: 10000000 }), recebido: fc.boolean() }), { maxLength: 30 }),
      fc.integer({ min: 0, max: 3300 }),
      (itens, bps) => {
        const e = estado({
          aliquotaManualBps: bps,
          recebiveis: itens.map((it, i) => recebivel({ id: `f${i}`, valorCentavos: it.valor, recebidoEm: it.recebido ? '2026-12-15' : null })),
        });
        const r = calcular(e);
        return r.dasComAcertoCentavos >= r.dasSemAcertoCentavos && r.baseComAcertoCentavos >= r.baseSemAcertoCentavos;
      },
    ), { numRuns: 200 });
  });
});

describe('cenário de antecipação', () => {
  it('antecipar não muda o DAS, reduz o buraco de caixa', () => {
    const c = cenarioAntecipacao(estadoDemo(), 50);
    expect(c.antecipadoCentavos).toBe(6000000);
    expect(c.dasCentavos).toBe(1795200);
    expect(c.faltaAposAntecipacaoCentavos).toBe(0);
  });
  it('0% mantém a falta; percentual é limitado a 0–100', () => {
    expect(cenarioAntecipacao(estadoDemo(), 0).faltaAposAntecipacaoCentavos).toBe(1195200);
    expect(cenarioAntecipacao(estadoDemo(), 999).percentual).toBe(100);
    expect(cenarioAntecipacao(estadoDemo(), -5).percentual).toBe(0);
  });
});

describe('análises', () => {
  it('concentração por cliente soma 100%', () => {
    const lista = acertoPorCliente(estadoDemo());
    expect(lista[0].cliente).toBe('Cliente Exemplo A');
    expect(lista.reduce((s, c) => s + c.participacaoBps, 0)).toBe(10000);
  });
  it('acerto por vencimento', () => {
    const faixas = acertoPorVencimento(estadoDemo());
    expect(faixas[0].totalCentavos).toBe(6000000);
    expect(faixas[1].totalCentavos).toBe(3500000);
    expect(faixas[2].totalCentavos).toBe(2500000);
  });
});

describe('CSV', () => {
  it('importa com cabeçalho padrão', () => {
    const imp = importarCSV('cliente;descricao;valor;vencimento;recebido_em\nCliente A;Parcela 1;10.000,00;15/01/2027;\nCliente B;Parcela 2;5.000,00;20/12/2026;18/12/2026');
    expect(imp.recebiveis).toHaveLength(2);
    expect(imp.recebiveis[0].recebidoEm).toBeNull();
    expect(imp.recebiveis[1].recebidoEm).toBe('2026-12-18');
    expect(imp.ignoradas).toBe(0);
  });
  it('aceita vírgula, aspas e coluna recebido sim/não', () => {
    const imp = importarCSV('cliente,valor,vencimento,recebido\n"Cliente, A","1.000,00",15/01/2027,nao\nCliente B,"2.000,00",20/12/2026,sim');
    expect(imp.recebiveis).toHaveLength(2);
    expect(imp.recebiveis[0].cliente).toBe('Cliente, A');
    expect(imp.recebiveis[1].recebidoEm).toBe('2026-12-31');
  });
  it('ignora linha inválida e conta', () => {
    const imp = importarCSV('cliente;valor;vencimento\nA;xyz;15/01/2027\nB;100,00;99/99/2027\nC;100,00;15/01/2027');
    expect(imp.recebiveis).toHaveLength(1);
    expect(imp.ignoradas).toBe(2);
  });
  it('cabeçalho sem valor/vencimento gera erro claro', () => {
    const imp = importarCSV('nome;telefone\nA;123');
    expect(imp.recebiveis).toHaveLength(0);
    expect(imp.erros[0]).toMatch(/valor e vencimento/);
  });
  it('exportação neutraliza fórmula e rotula situação', () => {
    expect(celulaCSV('=2+2')).toBe("'=2+2");
    expect(celulaCSV('@soma')).toBe("'@soma");
    const csv = exportarCSV(estado({ recebiveis: [recebivel({ cliente: '=cmd' })] }));
    expect(csv).toContain("'=cmd");
    expect(csv).toContain('entra no acerto de dezembro');
  });
  it('fuzz: importarCSV nunca lança', () => {
    fc.assert(fc.property(fc.string({ maxLength: 500 }), (s) => {
      const imp = importarCSV(s);
      return Array.isArray(imp.recebiveis) && imp.recebiveis.length <= 2000;
    }), { numRuns: 300 });
  });
});

describe('relatório e backup', () => {
  it('relatório cita base legal, vencimento e contador', () => {
    const texto = relatorioContador(estadoDemo());
    expect(texto).toContain('Resolução CGSN nº 196/2026');
    expect(texto).toContain('20/01/2027');
    expect(texto).toContain('confirme com seu contador');
    expect(texto).toContain('R$ 17.952,00');
  });
  it('JSON válido restaura; inválido é recusado', () => {
    expect(importarJSON(JSON.stringify(estadoDemo()))?.empresa).toContain('Exemplo');
    expect(importarJSON('{"versao":1}')).toBeNull();
    expect(importarJSON('não é json')).toBeNull();
    expect(importarJSON(JSON.stringify({ ...estadoDemo(), rbt12Centavos: -1 }))).toBeNull();
  });
});
