// DAS Dezembro — tabelas do Simples Nacional como DADOS versionados e
// editáveis (nunca constantes espalhadas pelo cálculo).
//
// Fonte: Lei Complementar nº 123, de 14 de dezembro de 2006, Anexos I a V,
// com a redação da Lei Complementar nº 155, de 27 de outubro de 2016
// (tabelas vigentes desde 01/01/2018). Conferido para esta versão em
// 14/12/2026. Se a legislação mudar, edite ESTE arquivo (ou ajuste a faixa
// na tela do app, que guarda o ajuste no estado local) e suba a versão.
//
// Fórmula legal da alíquota efetiva (art. 18, § 1º-A, da LC 123/2006):
//   alíquota efetiva = (RBT12 × alíquota nominal − parcela a deduzir) / RBT12
// RBT12 = receita bruta acumulada nos 12 meses anteriores ao período de
// apuração. Valores monetários em centavos inteiros; alíquotas em pontos
// base (1% = 100 bps) para nunca usar float em dinheiro.

export type AnexoId = 'I' | 'II' | 'III' | 'IV' | 'V';

export interface Faixa {
  /** Teto da faixa em RBT12 (centavos). */
  tetoRbt12Centavos: number;
  /** Alíquota nominal em pontos base (ex.: 7,30% = 730). */
  aliquotaNominalBps: number;
  /** Parcela a deduzir (centavos). */
  parcelaDeduzirCentavos: number;
}

export interface Anexo {
  id: AnexoId;
  nome: string;
  faixas: Faixa[];
}

export const VERSAO_TABELAS = 'LC 123/2006, Anexos I–V (redação da LC 155/2016) — conferido em 14/12/2026';
export const FONTE_TABELAS =
  'Lei Complementar nº 123, de 14 de dezembro de 2006, Anexos I a V, com a redação da Lei Complementar nº 155, de 27 de outubro de 2016';

const faixa = (tetoReais: number, aliquotaBps: number, deduzirReais: number): Faixa => ({
  tetoRbt12Centavos: tetoReais * 100,
  aliquotaNominalBps: aliquotaBps,
  parcelaDeduzirCentavos: deduzirReais * 100,
});

export const ANEXOS: Anexo[] = [
  {
    id: 'I',
    nome: 'Anexo I — Comércio',
    faixas: [
      faixa(180_000, 400, 0),
      faixa(360_000, 730, 5_940),
      faixa(720_000, 950, 13_860),
      faixa(1_800_000, 1_070, 22_500),
      faixa(3_600_000, 1_430, 87_300),
      faixa(4_800_000, 1_900, 378_000),
    ],
  },
  {
    id: 'II',
    nome: 'Anexo II — Indústria',
    faixas: [
      faixa(180_000, 450, 0),
      faixa(360_000, 780, 5_940),
      faixa(720_000, 1_000, 13_860),
      faixa(1_800_000, 1_120, 22_500),
      faixa(3_600_000, 1_470, 85_500),
      faixa(4_800_000, 3_000, 720_000),
    ],
  },
  {
    id: 'III',
    nome: 'Anexo III — Serviços',
    faixas: [
      faixa(180_000, 600, 0),
      faixa(360_000, 1_120, 9_360),
      faixa(720_000, 1_350, 17_640),
      faixa(1_800_000, 1_600, 35_640),
      faixa(3_600_000, 2_100, 125_640),
      faixa(4_800_000, 3_300, 648_000),
    ],
  },
  {
    id: 'IV',
    nome: 'Anexo IV — Serviços (CPP fora do DAS)',
    faixas: [
      faixa(180_000, 450, 0),
      faixa(360_000, 900, 8_100),
      faixa(720_000, 1_020, 12_420),
      faixa(1_800_000, 1_400, 39_780),
      faixa(3_600_000, 2_200, 183_780),
      faixa(4_800_000, 3_300, 828_000),
    ],
  },
  {
    id: 'V',
    nome: 'Anexo V — Serviços (fator R)',
    faixas: [
      faixa(180_000, 1_550, 0),
      faixa(360_000, 1_800, 4_500),
      faixa(720_000, 1_950, 9_900),
      faixa(1_800_000, 2_050, 17_100),
      faixa(3_600_000, 2_300, 62_100),
      faixa(4_800_000, 3_050, 540_000),
    ],
  },
];

/** Limite geral do Simples Nacional (RBT12) — LC 123/2006, art. 3º. */
export const LIMITE_SIMPLES_CENTAVOS = 4_800_000 * 100;
