// Validação Zod — renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { LIMITES, dataValida } from './core';

const centavos = z.number().int().min(0).max(LIMITES.valorCentavos);
const dataIso = z.string().refine(dataValida, 'data inválida');

export const recebivelSchema = z.object({
  id: z.string().min(1).max(80),
  cliente: z.string().trim().min(1).max(LIMITES.cliente),
  descricao: z.string().trim().max(LIMITES.descricao),
  valorCentavos: centavos,
  vencimento: dataIso,
  recebidoEm: dataIso.nullable(),
});

export const ajusteSchema = z.object({
  anexo: z.enum(['I', 'II', 'III', 'IV', 'V']),
  faixa: z.number().int().min(0).max(5),
  aliquotaNominalBps: z.number().int().min(0).max(LIMITES.aliquotaBps),
  parcelaDeduzirCentavos: centavos,
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  empresa: z.string().trim().max(LIMITES.empresa),
  anexo: z.enum(['I', 'II', 'III', 'IV', 'V']),
  rbt12Centavos: centavos,
  aliquotaManualBps: z.number().int().min(0).max(LIMITES.aliquotaBps).nullable(),
  outraReceitaRecebidaCentavos: centavos,
  reservaAtualCentavos: centavos,
  recebiveis: z.array(recebivelSchema).max(LIMITES.recebiveis),
  ajustesTabela: z.array(ajusteSchema).max(LIMITES.ajustes),
});

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
