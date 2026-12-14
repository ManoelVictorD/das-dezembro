// DAS Dezembro — núcleo puro (sem rede, sem disco, sem DOM).
// Dor: ME/EPP no regime de caixa do Simples soma à base de dezembro/2026
// tudo que vendeu/prestou e NÃO recebeu até 31/12/2026 — inclusive parcela
// não vencida — pelo art. 144-C da Resolução CGSN nº 196/2026 (DOU
// 24/11/2026). DAS vence 20/01/2027, sem parcelamento do acerto.
// Dinheiro em centavos inteiros; alíquota em pontos base. Simulador de
// reserva: não apura DAS oficial — confirme com seu contador.
import { ANEXOS, LIMITE_SIMPLES_CENTAVOS, type Anexo, type AnexoId, type Faixa } from './anexos';
export type { Anexo, AnexoId, Faixa };
export { ANEXOS, LIMITE_SIMPLES_CENTAVOS };
export const DATA_CORTE = '2026-12-31';
export const VENCIMENTO_DAS = '2027-01-20';
export interface Recebivel { id: string; cliente: string; descricao: string; valorCentavos: number; vencimento: string; recebidoEm: string | null; }
export interface AjusteFaixa { anexo: AnexoId; faixa: number; aliquotaNominalBps: number; parcelaDeduzirCentavos: number; }
export interface Estado {
  versao: 1; empresa: string; anexo: AnexoId; rbt12Centavos: number;
  aliquotaManualBps: number | null; outraReceitaRecebidaCentavos: number;
  reservaAtualCentavos: number; recebiveis: Recebivel[]; ajustesTabela: AjusteFaixa[];
}
export const LIMITES = { recebiveis: 2000, cliente: 120, descricao: 160, empresa: 120, valorCentavos: 480000000, aliquotaBps: 10000, ajustes: 30 } as const;
let contadorId = 0;
export function novoId(): string { contadorId += 1; return `r-${Date.now().toString(36)}-${contadorId.toString(36)}`; }

export function parseValor(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  let t = texto.trim().replace(/^R\$\s*/i, '').replace(/\s+/g, '');
  if (!t || t.startsWith('-') || t.startsWith('+')) return null;
  if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d+(,\d{1,2})?$/.test(t)) t = t.replace(',', '.');
  else if (!/^\d+\.\d{1,2}$/.test(t)) return null;
  const [reais, cent = ''] = t.split('.');
  const centavos = Number(reais) * 100 + Number(cent.padEnd(2, '0') || '0');
  if (!Number.isSafeInteger(centavos) || centavos > LIMITES.valorCentavos) return null;
  return centavos;
}
export function formatarBRL(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(centavos));
  const reais = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${reais},${String(abs % 100).padStart(2, '0')}`;
}
export function parsePercentual(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  const t = texto.trim().replace(/%$/, '').trim();
  if (!/^\d{1,3}([.,]\d{1,2})?$/.test(t)) return null;
  const bps = Math.round(Number(t.replace(',', '.')) * 100);
  return bps >= 0 && bps <= LIMITES.aliquotaBps ? bps : null;
}
export function formatarPercentual(bps: number): string { return `${(bps / 100).toFixed(2).replace('.', ',')}%`; }

export function dataValida(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [a, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
export function parseData(texto: string): string | null {
  if (typeof texto !== 'string') return null;
  const t = texto.trim();
  if (dataValida(t)) return t;
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  return dataValida(iso) ? iso : null;
}
export function formatarData(iso: string): string {
  if (!dataValida(iso)) return iso;
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}
export function diasEntre(deIso: string, ateIso: string): number {
  return Math.round((Date.parse(`${ateIso}T00:00:00Z`) - Date.parse(`${deIso}T00:00:00Z`)) / 86400000);
}

export function tabelaComAjustes(ajustes: AjusteFaixa[]): Anexo[] {
  return ANEXOS.map((anexo) => ({
    ...anexo,
    faixas: anexo.faixas.map((f, i) => {
      const ajuste = ajustes.find((a) => a.anexo === anexo.id && a.faixa === i);
      return ajuste ? { ...f, aliquotaNominalBps: ajuste.aliquotaNominalBps, parcelaDeduzirCentavos: ajuste.parcelaDeduzirCentavos } : { ...f };
    }),
  }));
}
export function faixaDoRbt12(anexo: Anexo, rbt12Centavos: number): { faixa: Faixa; indice: number } {
  const indice = anexo.faixas.findIndex((f) => rbt12Centavos <= f.tetoRbt12Centavos);
  const i = indice === -1 ? anexo.faixas.length - 1 : indice;
  return { faixa: anexo.faixas[i], indice: i };
}
export function aliquotaEfetivaBps(anexo: Anexo, rbt12Centavos: number): number {
  const { faixa } = faixaDoRbt12(anexo, rbt12Centavos);
  if (rbt12Centavos <= 0) return faixa.aliquotaNominalBps;
  const numerador = rbt12Centavos * faixa.aliquotaNominalBps - faixa.parcelaDeduzirCentavos * 10000;
  return Math.max(0, Math.round(numerador / rbt12Centavos));
}
export function aplicarAliquota(baseCentavos: number, aliquotaBps: number): number {
  return Math.round((baseCentavos * aliquotaBps) / 10000);
}
export function ehAcerto(r: Recebivel): boolean { return r.recebidoEm === null || r.recebidoEm > DATA_CORTE; }
export function recebidoEmDezembro(r: Recebivel): boolean {
  return r.recebidoEm !== null && r.recebidoEm >= '2026-12-01' && r.recebidoEm <= DATA_CORTE;
}

export interface Resultado {
  aliquotaBps: number; aliquotaOrigem: 'tabela' | 'manual'; faixaIndice: number;
  baseSemAcertoCentavos: number; acertoCentavos: number; acertoVencidoCentavos: number;
  acertoAVencerCentavos: number; baseComAcertoCentavos: number;
  dasSemAcertoCentavos: number; dasComAcertoCentavos: number; dasExtraCentavos: number;
  reservaNecessariaCentavos: number; faltaReservarCentavos: number; reservaPorDiaCentavos: number;
  qtdAcerto: number; qtdRecebidosDezembro: number; rbt12ProjetadoCentavos: number;
  faixaProjetadaIndice: number; mudaDeFaixa: boolean; passaLimiteSimples: boolean; folgaFaixaCentavos: number;
}

export function calcular(estado: Estado): Resultado {
  const tabela = tabelaComAjustes(estado.ajustesTabela);
  const anexo = tabela.find((a) => a.id === estado.anexo) ?? tabela[0];
  const { faixa, indice } = faixaDoRbt12(anexo, estado.rbt12Centavos);
  const aliquotaBps = estado.aliquotaManualBps ?? aliquotaEfetivaBps(anexo, estado.rbt12Centavos);
  let recebidoDez = estado.outraReceitaRecebidaCentavos;
  let acerto = 0, acertoVencido = 0, acertoAVencer = 0, qtdAcerto = 0, qtdRecebidosDezembro = 0;
  for (const r of estado.recebiveis) {
    if (ehAcerto(r)) {
      acerto += r.valorCentavos; qtdAcerto += 1;
      if (r.vencimento <= DATA_CORTE) acertoVencido += r.valorCentavos; else acertoAVencer += r.valorCentavos;
    } else if (recebidoEmDezembro(r)) { recebidoDez += r.valorCentavos; qtdRecebidosDezembro += 1; }
  }
  const baseSem = recebidoDez;
  const baseCom = recebidoDez + acerto;
  const dasSem = aplicarAliquota(baseSem, aliquotaBps);
  const dasCom = aplicarAliquota(baseCom, aliquotaBps);
  const falta = Math.max(0, dasCom - estado.reservaAtualCentavos);
  const dias = Math.max(1, diasEntre(DATA_CORTE, VENCIMENTO_DAS));
  const projetado = estado.rbt12Centavos + baseCom;
  const faixaProjetada = faixaDoRbt12(anexo, projetado);
  return {
    aliquotaBps, aliquotaOrigem: estado.aliquotaManualBps === null ? 'tabela' : 'manual', faixaIndice: indice,
    baseSemAcertoCentavos: baseSem, acertoCentavos: acerto, acertoVencidoCentavos: acertoVencido,
    acertoAVencerCentavos: acertoAVencer, baseComAcertoCentavos: baseCom,
    dasSemAcertoCentavos: dasSem, dasComAcertoCentavos: dasCom, dasExtraCentavos: dasCom - dasSem,
    reservaNecessariaCentavos: dasCom, faltaReservarCentavos: falta,
    reservaPorDiaCentavos: Math.ceil(falta / dias), qtdAcerto, qtdRecebidosDezembro,
    rbt12ProjetadoCentavos: projetado, faixaProjetadaIndice: faixaProjetada.indice,
    mudaDeFaixa: faixaProjetada.indice !== indice, passaLimiteSimples: projetado > LIMITE_SIMPLES_CENTAVOS,
    folgaFaixaCentavos: faixa.tetoRbt12Centavos - projetado,
  };
}

// Antecipar o recebimento NÃO reduz a base nem o DAS (recebido em dezembro
// e acerto entram na mesma base) — reduz o buraco de caixa: o dinheiro
// recebido até 31/12 cobre parte da reserva para 20/01/2027.
export function cenarioAntecipacao(estado: Estado, percentualAntecipado: number) {
  const pct = Math.min(100, Math.max(0, Math.trunc(percentualAntecipado)));
  const r = calcular(estado);
  const antecipado = Math.round((r.acertoCentavos * pct) / 100);
  const faltaApos = Math.max(0, r.dasComAcertoCentavos - estado.reservaAtualCentavos - antecipado);
  return { percentual: pct, antecipadoCentavos: antecipado, acertoRestanteCentavos: r.acertoCentavos - antecipado, baseCentavos: r.baseComAcertoCentavos, dasCentavos: r.dasComAcertoCentavos, faltaAposAntecipacaoCentavos: faltaApos };
}

export interface ResumoCliente { cliente: string; totalCentavos: number; qtd: number; participacaoBps: number; }
export function acertoPorCliente(estado: Estado): ResumoCliente[] {
  const mapa = new Map<string, { total: number; qtd: number }>();
  let total = 0;
  for (const r of estado.recebiveis) {
    if (!ehAcerto(r)) continue;
    total += r.valorCentavos;
    const atual = mapa.get(r.cliente) ?? { total: 0, qtd: 0 };
    atual.total += r.valorCentavos; atual.qtd += 1; mapa.set(r.cliente, atual);
  }
  return [...mapa.entries()].map(([cliente, v]) => ({ cliente, totalCentavos: v.total, qtd: v.qtd, participacaoBps: total > 0 ? Math.round((v.total * 10000) / total) : 0 })).sort((a, b) => b.totalCentavos - a.totalCentavos);
}

export interface FaixaVencimento { rotulo: string; totalCentavos: number; qtd: number; }
export function acertoPorVencimento(estado: Estado): FaixaVencimento[] {
  const faixas: FaixaVencimento[] = [
    { rotulo: 'Vencido até 31/12/2026', totalCentavos: 0, qtd: 0 },
    { rotulo: 'Vence em janeiro/2027', totalCentavos: 0, qtd: 0 },
    { rotulo: 'Vence de fevereiro/2027 em diante', totalCentavos: 0, qtd: 0 },
  ];
  for (const r of estado.recebiveis) {
    if (!ehAcerto(r)) continue;
    const i = r.vencimento <= DATA_CORTE ? 0 : r.vencimento <= '2027-01-31' ? 1 : 2;
    faixas[i].totalCentavos += r.valorCentavos; faixas[i].qtd += 1;
  }
  return faixas;
}

export function celulaCSV(valor: string): string {
  let v = String(valor);
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  if (/[";\n\r]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}
export function dividirLinhaCSV(linha: string, separador: ';' | ','): string[] {
  const celulas: string[] = []; let atual = ''; let aspas = false;
  for (let i = 0; i < linha.length; i += 1) {
    const c = linha[i];
    if (aspas) {
      if (c === '"' && linha[i + 1] === '"') { atual += '"'; i += 1; }
      else if (c === '"') aspas = false; else atual += c;
    } else if (c === '"') aspas = true;
    else if (c === separador) { celulas.push(atual); atual = ''; }
    else atual += c;
  }
  celulas.push(atual);
  return celulas.map((c) => c.trim());
}

export interface ImportacaoCSV { recebiveis: Recebivel[]; ignoradas: number; erros: string[]; }
const RECEBIDO_SIM = new Set(['sim', 's', 'true', '1', 'recebido', 'pago']);
const RECEBIDO_NAO = new Set(['nao', 'não', 'n', 'false', '0', 'a receber', 'aberto', 'pendente', '']);

// CSV: cliente;descricao;valor;vencimento;recebido_em (vazio = não recebido).
// Também aceita coluna recebido (sim/não); "sim" sem data = recebido em dez.
export function importarCSV(texto: string): ImportacaoCSV {
  const resultado: ImportacaoCSV = { recebiveis: [], ignoradas: 0, erros: [] };
  if (typeof texto !== 'string' || texto.length > 5000000) { resultado.erros.push('Arquivo grande demais (limite de 5 MB).'); return resultado; }
  const linhas = texto.replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim() !== '');
  if (linhas.length === 0) { resultado.erros.push('Nenhuma linha encontrada.'); return resultado; }
  const separador: ';' | ',' = linhas[0].includes(';') ? ';' : ',';
  const cabecalho = dividirLinhaCSV(linhas[0], separador).map((c) => c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z_]/g, ''));
  const idx = (nomes: string[]) => cabecalho.findIndex((c) => nomes.includes(c));
  const iCliente = idx(['cliente', 'nome', 'pagador']);
  const iDescricao = idx(['descricao', 'historico', 'referencia', 'documento']);
  const iValor = idx(['valor', 'montante', 'total']);
  const iVencimento = idx(['vencimento', 'data_vencimento', 'vence_em']);
  const iRecebidoEm = idx(['recebido_em', 'data_recebimento', 'pagamento_em']);
  const iRecebido = idx(['recebido', 'pago', 'status']);
  if (iValor === -1 || iVencimento === -1) { resultado.erros.push('Cabeçalho precisa das colunas valor e vencimento (ex.: cliente;descricao;valor;vencimento;recebido_em).'); return resultado; }
  for (let n = 1; n < linhas.length; n += 1) {
    if (resultado.recebiveis.length >= LIMITES.recebiveis) { resultado.erros.push(`Limite de ${LIMITES.recebiveis} recebíveis atingido; linhas restantes ignoradas.`); break; }
    const celulas = dividirLinhaCSV(linhas[n], separador);
    const valor = parseValor(celulas[iValor] ?? '');
    const vencimento = parseData(celulas[iVencimento] ?? '');
    if (valor === null || vencimento === null) { resultado.ignoradas += 1; continue; }
    let recebidoEm: string | null = null;
    const brutoEm = iRecebidoEm >= 0 ? (celulas[iRecebidoEm] ?? '') : '';
    const bruto = iRecebido >= 0 ? (celulas[iRecebido] ?? '').toLowerCase() : '';
    if (brutoEm) { recebidoEm = parseData(brutoEm); if (recebidoEm === null) { resultado.ignoradas += 1; continue; } }
    else if (RECEBIDO_SIM.has(bruto)) recebidoEm = DATA_CORTE;
    else if (!RECEBIDO_NAO.has(bruto)) { resultado.ignoradas += 1; continue; }
    resultado.recebiveis.push({
      id: novoId(),
      cliente: (iCliente >= 0 ? celulas[iCliente] : '').slice(0, LIMITES.cliente) || 'Sem cliente',
      descricao: (iDescricao >= 0 ? celulas[iDescricao] : '').slice(0, LIMITES.descricao),
      valorCentavos: valor, vencimento, recebidoEm,
    });
  }
  return resultado;
}

export function exportarCSV(estado: Estado): string {
  const linhas = ['cliente;descricao;valor;vencimento;recebido_em;situacao_no_acerto'];
  const ordenados = [...estado.recebiveis].sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  for (const r of ordenados) {
    linhas.push([celulaCSV(r.cliente), celulaCSV(r.descricao), (r.valorCentavos / 100).toFixed(2).replace('.', ','), formatarData(r.vencimento), r.recebidoEm ? formatarData(r.recebidoEm) : '', ehAcerto(r) ? 'entra no acerto de dezembro' : recebidoEmDezembro(r) ? 'recebido em dezembro' : 'recebido antes de dezembro'].join(';'));
  }
  return linhas.join('\n');
}

export function relatorioContador(estado: Estado): string {
  const r = calcular(estado);
  return [
    'DAS Dezembro — simulação de reserva (regime de caixa, Simples Nacional)',
    `Empresa: ${estado.empresa || '(não informada)'} · Anexo ${estado.anexo} · RBT12 informado: ${formatarBRL(estado.rbt12Centavos)}`,
    `Alíquota efetiva usada: ${formatarPercentual(r.aliquotaBps)} (${r.aliquotaOrigem === 'manual' ? 'informada' : 'calculada pela tabela do anexo'})`,
    '',
    `Base de dezembro sem acerto (recebido): ${formatarBRL(r.baseSemAcertoCentavos)} → DAS ${formatarBRL(r.dasSemAcertoCentavos)}`,
    `Acerto (não recebido até 31/12/2026): ${formatarBRL(r.acertoCentavos)} (${r.qtdAcerto} recebível(is); vencido ${formatarBRL(r.acertoVencidoCentavos)}, a vencer ${formatarBRL(r.acertoAVencerCentavos)})`,
    `Base com acerto: ${formatarBRL(r.baseComAcertoCentavos)} → DAS ${formatarBRL(r.dasComAcertoCentavos)} (vencimento 20/01/2027, sem parcelamento do acerto)`,
    `DAS extra do acerto: ${formatarBRL(r.dasExtraCentavos)} · Reserva atual: ${formatarBRL(estado.reservaAtualCentavos)} · Falta reservar: ${formatarBRL(r.faltaReservarCentavos)}`,
    '',
    'Base legal citada: Resolução CGSN nº 196/2026 (art. 144-C) — acerto do regime de caixa na competência de dezembro/2026.',
    'Simulação local para reserva de caixa. Não é apuração oficial: confirme com seu contador antes de pagar.',
  ].join('\n');
}
