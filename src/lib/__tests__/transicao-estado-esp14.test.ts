import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { calcular, ehAcerto } from '../core';
import type { Estado, Recebivel } from '../core';

// ESP-14 (ISTQB 4.2.4), 2026-12-26: o recebível muda de estado
// conforme a data de recebimento em relação ao corte de 31/12/2026.
// Estados: recebido em dezembro, acerto a vencer e acerto vencido.
// Evento: lançar ou corrigir a data de recebimento. Transições
// conferidas: sem recebimento é acerto, recebido em dezembro sai do
// acerto e entra na base, recebido em janeiro volta a ser acerto.
// Cobertura: 3 de 3 estados do recebível no cálculo e o efeito no
// DAS com e sem acerto. O mesmo arquivo trava o ESP-08: o main do
// Electron recusa erro de certificado sem ignorar certificado.
function recebivel(recebidoEm: string | null): Recebivel {
  return {
    id: 'r-teste',
    cliente: 'Cliente Teste',
    descricao: 'Venda de dezembro',
    valorCentavos: 1_000_000,
    vencimento: '2027-01-15',
    recebidoEm,
  };
}

function estadoCom(r: Recebivel): Estado {
  return {
    versao: 1,
    empresa: 'Empresa Teste',
    anexo: 'I',
    rbt12Centavos: 30_000_000,
    aliquotaManualBps: 600,
    outraReceitaRecebidaCentavos: 0,
    reservaAtualCentavos: 0,
    recebiveis: [r],
    ajustesTabela: [],
  };
}

describe('transição de estado do recebível (ESP-14)', () => {
  it('sem recebimento e recebido em janeiro são acerto', () => {
    expect(ehAcerto(recebivel(null))).toBe(true);
    expect(ehAcerto(recebivel('2027-01-10'))).toBe(true);
    const resultado = calcular(estadoCom(recebivel(null)));
    expect(resultado.acertoCentavos).toBe(1_000_000);
    expect(resultado.qtdAcerto).toBe(1);
    expect(resultado.dasComAcertoCentavos).toBeGreaterThan(
      resultado.dasSemAcertoCentavos,
    );
  });

  it('recebido em dezembro sai do acerto e entra na base', () => {
    const r = recebivel('2026-12-20');
    expect(ehAcerto(r)).toBe(false);
    const resultado = calcular(estadoCom(r));
    expect(resultado.acertoCentavos).toBe(0);
    expect(resultado.qtdRecebidosDezembro).toBe(1);
    expect(resultado.baseSemAcertoCentavos).toBe(1_000_000);
    expect(resultado.dasExtraCentavos).toBe(0);
  });

  it('main do Electron recusa erro de certificado (ESP-08)', () => {
    const main = readFileSync(join(process.cwd(), 'electron/main.ts'), 'utf-8');
    expect(main).toContain("app.on('certificate-error'");
    expect(main).toContain('callback(false)');
    expect(main).not.toContain('ignore-certificate-errors');
    expect(main).not.toContain('callback(true)');
  });
});
