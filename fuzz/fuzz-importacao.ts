// A46 — fuzzing da entrada não confiável real (auditoria 14/12/2026):
// JSON importado (importarJSON/estadoSchema — arquivo do usuário e estado
// do Electron/IPC) e CSV de recebíveis (importarCSV), além dos parsers de
// valor/data/percentual. Invariantes: nunca lança; resultado é null/erro
// ou um estado dentro dos LIMITES; nenhum valor fora da faixa entra.
// fast-check já é devDependency do repo. FUZZ_RUNS escala (CI: 5000).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { LIMITES, importarCSV, parseData, parsePercentual, parseValor } from '../src/lib/core';
import { estadoSchema, importarJSON } from '../src/lib/validate';

const RUNS = Number(process.env.FUZZ_RUNS ?? 1000);

describe('fuzz de importação JSON/CSV (A46)', () => {
  it('importarJSON com texto arbitrário nunca lança e só devolve estado válido', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 4000 }), (texto) => {
        const estado = importarJSON(texto);
        if (estado !== null) {
          expect(estadoSchema.safeParse(estado).success).toBe(true);
          expect(estado.recebiveis.length).toBeLessThanOrEqual(LIMITES.recebiveis);
        }
      }),
      { numRuns: RUNS },
    );
  });

  it('importarJSON com objeto arbitrário serializado nunca lança', () => {
    fc.assert(
      fc.property(fc.anything({ maxDepth: 4 }), (valor) => {
        let texto: string;
        try { texto = JSON.stringify(valor) ?? 'null'; } catch { return; }
        const estado = importarJSON(texto);
        if (estado !== null) expect(estadoSchema.safeParse(estado).success).toBe(true);
      }),
      { numRuns: RUNS },
    );
  });

  it('importarCSV com texto arbitrário nunca lança e respeita os limites', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 4000 }), (texto) => {
        const r = importarCSV(texto);
        expect(r.recebiveis.length).toBeLessThanOrEqual(LIMITES.recebiveis);
        expect(r.ignoradas).toBeGreaterThanOrEqual(0);
        for (const rec of r.recebiveis) {
          expect(rec.valorCentavos).toBeGreaterThanOrEqual(0);
          expect(rec.valorCentavos).toBeLessThanOrEqual(LIMITES.valorCentavos);
          expect(rec.cliente.length).toBeLessThanOrEqual(LIMITES.cliente);
          expect(rec.descricao.length).toBeLessThanOrEqual(LIMITES.descricao);
        }
      }),
      { numRuns: RUNS },
    );
  });

  it('CSV estruturado com células hostis nunca lança nem estoura limites', () => {
    const celula = fc.string({ maxLength: 60 });
    fc.assert(
      fc.property(fc.array(fc.tuple(celula, celula, celula, celula, celula), { maxLength: 40 }), (linhas) => {
        const csv = ['cliente;descricao;valor;vencimento;recebido_em',
          ...linhas.map((l) => l.join(';'))].join('\n');
        const r = importarCSV(csv);
        for (const rec of r.recebiveis) {
          expect(Number.isSafeInteger(rec.valorCentavos)).toBe(true);
          expect(rec.vencimento).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        }
      }),
      { numRuns: RUNS },
    );
  });

  it('parsers de valor/data/percentual nunca lançam e ficam na faixa', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 80 }), (s) => {
        const v = parseValor(s);
        if (v !== null) { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(LIMITES.valorCentavos); }
        const d = parseData(s);
        if (d !== null) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        const p = parsePercentual(s);
        if (p !== null) { expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThanOrEqual(LIMITES.aliquotaBps); }
      }),
      { numRuns: RUNS },
    );
  });
});
