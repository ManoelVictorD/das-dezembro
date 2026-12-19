import { useEffect, useMemo, useRef, useState } from 'react';
import {
  acertoPorCliente, acertoPorVencimento, calcular, cenarioAntecipacao, ehAcerto,
  exportarCSV, formatarBRL, formatarData, formatarPercentual, importarCSV, novoId,
  parseData, parsePercentual, parseValor, recebidoEmDezembro, relatorioContador,
  tabelaComAjustes, type AnexoId, type Estado,
} from './lib/core';
import { FONTE_TABELAS, VERSAO_TABELAS } from './lib/anexos';
import { cifrarTexto, decifrarTexto, ehCifrado } from './lib/cofre';
import { estadoDemo, estadoVazio } from './lib/demo';
import { estadoSchema, importarJSON } from './lib/validate';

declare global {
  interface Window {
    dasDezembro?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'das-dezembro-estado-v1';

function baixar(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome; a.click();
  URL.revokeObjectURL(url);
}

function textoMoeda(centavos: number): string {
  return (centavos / 100).toFixed(2).replace('.', ',');
}

export default function App() {
  useEffect(() => { document.getElementById('carregando-inicial')?.remove(); }, []);
  const [estado, setEstado] = useState<Estado>(() => estadoDemo());
  const [carregado, setCarregado] = useState(false);
  const [aviso, setAviso] = useState('');
  const [antecipacao, setAntecipacao] = useState(0);
  const [csvColado, setCsvColado] = useState('');
  const [novo, setNovo] = useState({ cliente: '', descricao: '', valor: '', vencimento: '', recebidoEm: '' });
  const [campos, setCampos] = useState({ rbt12: '', aliquota: '', outra: '', reserva: '' });
  const arquivoRef = useRef<HTMLInputElement>(null);
  const jsonRef = useRef<HTMLInputElement>(null);

  function sincronizarCampos(e: Estado) {
    setCampos({
      rbt12: textoMoeda(e.rbt12Centavos),
      aliquota: e.aliquotaManualBps === null ? '' : (e.aliquotaManualBps / 100).toFixed(2).replace('.', ','),
      outra: textoMoeda(e.outraReceitaRecebidaCentavos),
      reserva: textoMoeda(e.reservaAtualCentavos),
    });
  }

  useEffect(() => {
    let vivo = true;
    async function carregar() {
      try {
        if (window.dasDezembro) {
          const bruto = await window.dasDezembro.carregarEstado();
          const parsed = estadoSchema.safeParse(bruto);
          if (vivo && parsed.success) { setEstado(parsed.data); sincronizarCampos(parsed.data); }
          else if (vivo) sincronizarCampos(estadoDemo());
        } else {
          const bruto = localStorage.getItem(CHAVE_LOCAL);
          const claro = bruto && ehCifrado(bruto) ? await decifrarTexto(bruto, 'cofre-das-dezembro') : bruto;
          const parsed = claro ? importarJSON(claro) : null;
          if (vivo && parsed) { setEstado(parsed); sincronizarCampos(parsed); }
          else if (vivo) sincronizarCampos(estadoDemo());
        }
      } catch {
        if (vivo) sincronizarCampos(estadoDemo());
      }
      if (vivo) setCarregado(true);
    }
    void carregar();
    return () => { vivo = false; };
  }, []);

  useEffect(() => {
    if (!carregado) return;
    if (window.dasDezembro) void window.dasDezembro.salvarEstado(estado);
    else {
      void cifrarTexto(JSON.stringify(estado), 'cofre-das-dezembro').then((cifrado) => {
        try { localStorage.setItem(CHAVE_LOCAL, cifrado); } catch { /* armazenamento cheio: segue sem salvar */ }
      });
    }
  }, [estado, carregado]);

  const resultado = useMemo(() => calcular(estado), [estado]);
  const cenario = useMemo(() => cenarioAntecipacao(estado, antecipacao), [estado, antecipacao]);
  const porCliente = useMemo(() => acertoPorCliente(estado), [estado]);
  const porVencimento = useMemo(() => acertoPorVencimento(estado), [estado]);
  const tabela = useMemo(() => tabelaComAjustes(estado.ajustesTabela), [estado.ajustesTabela]);
  const anexoAtual = tabela.find((a) => a.id === estado.anexo) ?? tabela[0];

  function campoMoeda(chave: 'rbt12' | 'outra' | 'reserva', valor: string, aplicar: (centavos: number) => Partial<Estado>) {
    setCampos((c) => ({ ...c, [chave]: valor }));
    const centavos = parseValor(valor);
    if (centavos !== null) setEstado((e) => ({ ...e, ...aplicar(centavos) }));
  }

  function importarTextoCSV(texto: string) {
    const imp = importarCSV(texto);
    if (imp.erros.length > 0 && imp.recebiveis.length === 0) { setAviso(imp.erros.join(' ')); return; }
    setEstado((e) => ({ ...e, recebiveis: [...e.recebiveis, ...imp.recebiveis].slice(0, 2000) }));
    setAviso(`${imp.recebiveis.length} recebível(is) importado(s)${imp.ignoradas ? `; ${imp.ignoradas} linha(s) ignorada(s) por valor/data inválidos` : ''}.`);
  }

  function adicionarRecebivel() {
    const valor = parseValor(novo.valor);
    const vencimento = parseData(novo.vencimento);
    const recebidoEm = novo.recebidoEm ? parseData(novo.recebidoEm) : null;
    if (!novo.cliente.trim() || valor === null || vencimento === null || (novo.recebidoEm && recebidoEm === null)) {
      setAviso('Confira cliente, valor e vencimento (DD/MM/AAAA) do recebível.');
      return;
    }
    setEstado((e) => ({
      ...e,
      recebiveis: [...e.recebiveis, { id: novoId(), cliente: novo.cliente.trim(), descricao: novo.descricao.trim(), valorCentavos: valor, vencimento, recebidoEm }],
    }));
    setNovo({ cliente: '', descricao: '', valor: '', vencimento: '', recebidoEm: '' });
    setAviso('Recebível adicionado.');
  }

  function ajustarFaixa(indice: number, campo: 'aliquota' | 'deducao', valor: string) {
    const faixa = anexoAtual.faixas[indice];
    const aliquotaBps = campo === 'aliquota' ? parsePercentual(valor) : faixa.aliquotaNominalBps;
    const deducao = campo === 'deducao' ? parseValor(valor) : faixa.parcelaDeduzirCentavos;
    if (aliquotaBps === null || deducao === null) return;
    setEstado((e) => ({
      ...e,
      ajustesTabela: [
        ...e.ajustesTabela.filter((a) => !(a.anexo === e.anexo && a.faixa === indice)),
        { anexo: e.anexo, faixa: indice, aliquotaNominalBps: aliquotaBps, parcelaDeduzirCentavos: deducao },
      ],
    }));
  }

  return (
    <main id="conteudo" tabIndex={-1} className="pagina">
      <header className="topo">
        <div className="marca" aria-hidden="true">31</div>
        <div>
          <h1>DAS Dezembro</h1>
          <p>
            Sua empresa do Simples no <strong>regime de caixa</strong> paga em janeiro o imposto de
            tudo que vendeu e <strong>não recebeu até 31/12/2026</strong>. Importe os recebíveis,
            veja o DAS de dezembro com o acerto e reserve para <strong>20/01/2027</strong> — sem
            surpresa. 100% local: nenhum dado sai desta máquina.
          </p>
        </div>
      </header>

      <section className="lei" aria-label="Base legal">
        <strong>Por que dezembro muda:</strong> a <strong>Resolução CGSN nº 196/2026</strong> (DOU de
        24/11/2026) criou o art. 144-C: ME/EPP no regime de caixa soma à base de dezembro/2026 tudo
        que vendeu/prestou e não recebeu em 31/12/2026, inclusive parcela ainda não vencida. O DAS
        vence em 20/01/2027, <strong>sem parcelamento do acerto</strong>. Simulador de reserva —{' '}
        <strong>confirme com seu contador</strong> antes de pagar; isto não é a apuração oficial.
      </section>

      {aviso && <p className="aviso" role="status">{aviso}</p>}

      <section className="cartoes" aria-label="Resultado">
        <div className="cartao">
          <span>Base sem acerto (recebido)</span>
          <strong>{formatarBRL(resultado.baseSemAcertoCentavos)}</strong>
          <small>DAS seria {formatarBRL(resultado.dasSemAcertoCentavos)}</small>
        </div>
        <div className="cartao alerta">
          <span>Acerto (não recebido até 31/12)</span>
          <strong>{formatarBRL(resultado.acertoCentavos)}</strong>
          <small>{resultado.qtdAcerto} recebível(is) · vencido {formatarBRL(resultado.acertoVencidoCentavos)} · a vencer {formatarBRL(resultado.acertoAVencerCentavos)}</small>
        </div>
        <div className="cartao destaque">
          <span>DAS de dezembro com acerto</span>
          <strong>{formatarBRL(resultado.dasComAcertoCentavos)}</strong>
          <small>base {formatarBRL(resultado.baseComAcertoCentavos)} × {formatarPercentual(resultado.aliquotaBps)} · vence 20/01/2027</small>
        </div>
        <div className="cartao alerta">
          <span>DAS extra do acerto</span>
          <strong>{formatarBRL(resultado.dasExtraCentavos)}</strong>
          <small>é o valor que pega quem não reservou</small>
        </div>
        <div className="cartao destaque">
          <span>Falta reservar</span>
          <strong>{formatarBRL(resultado.faltaReservarCentavos)}</strong>
          <small>reserva atual {formatarBRL(estado.reservaAtualCentavos)} · {formatarBRL(resultado.reservaPorDiaCentavos)}/dia até 20/01/2027</small>
        </div>
      </section>

      {(resultado.mudaDeFaixa || resultado.passaLimiteSimples) && (
        <p className="aviso forte" role="alert">
          {resultado.passaLimiteSimples
            ? 'Atenção: RBT12 + base de dezembro com acerto passa do limite de R$ 4.800.000,00 do Simples Nacional. Fale com seu contador antes de qualquer decisão.'
            : `Atenção de faixa: com o acerto, a projeção de RBT12 (${formatarBRL(resultado.rbt12ProjetadoCentavos)}) muda da faixa ${resultado.faixaIndice + 1} para a faixa ${resultado.faixaProjetadaIndice + 1} do Anexo ${estado.anexo} — a alíquota dos próximos meses pode subir. Confirme com seu contador.`}
        </p>
      )}

      <section className="painel" aria-label="Dados da empresa">
        <h2>Dados da empresa</h2>
        <div className="grade">
          <label>Empresa
            <input value={estado.empresa} maxLength={120} placeholder="Ex.: Minha Prestadora LTDA"
              onChange={(e) => setEstado((s) => ({ ...s, empresa: e.target.value }))} />
          </label>
          <label>Anexo do Simples
            <select value={estado.anexo} onChange={(e) => setEstado((s) => ({ ...s, anexo: e.target.value as AnexoId }))}>
              {tabela.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
          </label>
          <label>RBT12 (12 meses anteriores) — R$
            <input inputMode="decimal" value={campos.rbt12} placeholder="900.000,00"
              onChange={(e) => campoMoeda('rbt12', e.target.value, (v) => ({ rbt12Centavos: v }))} />
          </label>
          <label>Alíquota efetiva informada (%) — vazio usa a tabela
            <input inputMode="decimal" value={campos.aliquota} placeholder="Ex.: 10,56"
              onChange={(e) => {
                setCampos((c) => ({ ...c, aliquota: e.target.value }));
                if (e.target.value.trim() === '') setEstado((s) => ({ ...s, aliquotaManualBps: null }));
                else {
                  const bps = parsePercentual(e.target.value);
                  if (bps !== null) setEstado((s) => ({ ...s, aliquotaManualBps: bps }));
                }
              }} />
          </label>
          <label>Receita de dezembro já recebida (fora da lista) — R$
            <input inputMode="decimal" value={campos.outra} placeholder="50.000,00"
              onChange={(e) => campoMoeda('outra', e.target.value, (v) => ({ outraReceitaRecebidaCentavos: v }))} />
          </label>
          <label>Já reservado para o DAS — R$
            <input inputMode="decimal" value={campos.reserva} placeholder="0,00"
              onChange={(e) => campoMoeda('reserva', e.target.value, (v) => ({ reservaAtualCentavos: v }))} />
          </label>
        </div>
        <p className="nota">
          Alíquota efetiva em uso: <strong>{formatarPercentual(resultado.aliquotaBps)}</strong>{' '}
          ({resultado.aliquotaOrigem === 'manual' ? 'informada por você/contador' : `calculada pela tabela do Anexo ${estado.anexo}, faixa ${resultado.faixaIndice + 1}`}).
          Tabelas: {VERSAO_TABELAS}. Fonte: {FONTE_TABELAS}.
        </p>
        <details>
          <summary>Tabela do {anexoAtual.nome} (editável — ajuste fica salvo neste aparelho)</summary>
          <div className="tabela-rolagem" tabIndex={0} aria-label="Tabela do anexo (rolável)">
          <table className="tabela">
            <thead><tr><th>Faixa</th><th>RBT12 até</th><th>Alíquota nominal (%)</th><th>Parcela a deduzir (R$)</th></tr></thead>
            <tbody>
              {anexoAtual.faixas.map((f, i) => (
                <tr key={i}>
                  <td>{i + 1}ª</td><td>{formatarBRL(f.tetoRbt12Centavos)}</td>
                  <td><input aria-label={`Alíquota nominal da faixa ${i + 1}`} inputMode="decimal"
                    defaultValue={(f.aliquotaNominalBps / 100).toFixed(2).replace('.', ',')}
                    key={`a-${estado.anexo}-${i}-${f.aliquotaNominalBps}`}
                    onBlur={(e) => ajustarFaixa(i, 'aliquota', e.target.value)} /></td>
                  <td><input aria-label={`Parcela a deduzir da faixa ${i + 1}`} inputMode="decimal"
                    defaultValue={textoMoeda(f.parcelaDeduzirCentavos)}
                    key={`d-${estado.anexo}-${i}-${f.parcelaDeduzirCentavos}`}
                    onBlur={(e) => ajustarFaixa(i, 'deducao', e.target.value)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {estado.ajustesTabela.length > 0 && (
            <button type="button" onClick={() => setEstado((s) => ({ ...s, ajustesTabela: [] }))}>
              Restaurar tabelas originais
            </button>
          )}
          </div>
        </details>
      </section>

      <section className="painel" aria-label="Recebíveis">
        <h2>Recebíveis (o que foi vendido/prestado)</h2>
        <p className="nota">
          Exemplo inicial rotulado: R$ 50.000 recebidos + R$ 120.000 a receber = DAS de R$ 17.952
          com acerto contra R$ 5.280 sem (alíquota de 10,56% do exemplo publicado). Apague e importe
          os seus — cliente aqui é só um rótulo local, nada sai da máquina.
        </p>
        <div className="grade">
          <label>Cliente
            <input value={novo.cliente} maxLength={120} placeholder="Ex.: Cliente A"
              onChange={(e) => setNovo({ ...novo, cliente: e.target.value })} />
          </label>
          <label>Descrição
            <input value={novo.descricao} maxLength={160} placeholder="Ex.: Parcela 2 de 6"
              onChange={(e) => setNovo({ ...novo, descricao: e.target.value })} />
          </label>
          <label>Valor — R$
            <input inputMode="decimal" value={novo.valor} placeholder="10.000,00"
              onChange={(e) => setNovo({ ...novo, valor: e.target.value })} />
          </label>
          <label>Vencimento (DD/MM/AAAA)
            <input value={novo.vencimento} placeholder="15/01/2027"
              onChange={(e) => setNovo({ ...novo, vencimento: e.target.value })} />
          </label>
          <label>Recebido em (vazio = não recebido)
            <input value={novo.recebidoEm} placeholder="20/12/2026"
              onChange={(e) => setNovo({ ...novo, recebidoEm: e.target.value })} />
          </label>
        </div>
        <button type="button" className="primario" onClick={adicionarRecebivel}>Adicionar recebível</button>

        <h3>Importar CSV de recebíveis</h3>
        <p className="nota">
          Cabeçalho: <code>cliente;descricao;valor;vencimento;recebido_em</code> — recebido_em vazio
          significa não recebido até 31/12/2026 (entra no acerto). Datas DD/MM/AAAA ou AAAA-MM-DD.
        </p>
        <label className="oculto" htmlFor="csv-colado">CSV de recebíveis</label>
        <textarea id="csv-colado" rows={4} value={csvColado}
          placeholder={'cliente;descricao;valor;vencimento;recebido_em\nCliente A;Parcela 1;10.000,00;15/01/2027;'}
          onChange={(e) => setCsvColado(e.target.value)} />
        <div className="acoes">
          <button type="button" onClick={() => importarTextoCSV(csvColado)}>Importar recebíveis do CSV</button>
          <button type="button" onClick={() => arquivoRef.current?.click()}>Importar arquivo CSV</button>
          <input ref={arquivoRef} type="file" accept=".csv,text/csv,text/plain" className="oculto"
            aria-label="Arquivo CSV de recebíveis"
            onChange={(e) => {
              const arquivo = e.target.files?.[0];
              if (arquivo) void arquivo.text().then(importarTextoCSV);
              e.target.value = '';
            }} />
        </div>

        {estado.recebiveis.length === 0 ? (
          <p className="nota">Nenhum recebível ainda. Adicione acima ou importe o CSV do seu sistema/contador.</p>
        ) : (
          <div className="tabela-rolagem" tabIndex={0} aria-label="Recebíveis (tabela rolável)">
          <table className="tabela">
            <thead><tr><th>Cliente</th><th>Descrição</th><th>Valor</th><th>Vencimento</th><th>Situação</th><th>Ações</th></tr></thead>
            <tbody>
              {[...estado.recebiveis].sort((a, b) => a.vencimento.localeCompare(b.vencimento)).map((r) => (
                <tr key={r.id}>
                  <td>{r.cliente}</td><td>{r.descricao || '—'}</td><td>{formatarBRL(r.valorCentavos)}</td>
                  <td>{formatarData(r.vencimento)}</td>
                  <td>{ehAcerto(r)
                    ? <span className="selo acerto">entra no acerto</span>
                    : recebidoEmDezembro(r)
                      ? <span className="selo recebido">recebido em dezembro ({formatarData(r.recebidoEm ?? '')})</span>
                      : <span className="selo antigo">recebido antes de dezembro</span>}</td>
                  <td className="acoes-celula">
                    {ehAcerto(r)
                      ? <button type="button" onClick={() => setEstado((s) => ({ ...s, recebiveis: s.recebiveis.map((x) => x.id === r.id ? { ...x, recebidoEm: '2026-12-31' } : x) }))}>Marcar recebido até 31/12</button>
                      : <button type="button" onClick={() => setEstado((s) => ({ ...s, recebiveis: s.recebiveis.map((x) => x.id === r.id ? { ...x, recebidoEm: null } : x) }))}>Desfazer recebimento</button>}
                    <button type="button" onClick={() => setEstado((s) => ({ ...s, recebiveis: s.recebiveis.filter((x) => x.id !== r.id) }))}>Excluir</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </section>

      <section className="painel" aria-label="Cenário e concentração">
        <h2>E se eu receber parte antes de 31/12?</h2>
        <label>Antecipar recebimentos do acerto: {antecipacao}%
          <input type="range" min={0} max={100} step={5} value={antecipacao}
            aria-label="Percentual do acerto antecipado"
            onChange={(e) => setAntecipacao(Number(e.target.value))} />
        </label>
        <p>
          Recebendo <strong>{formatarBRL(cenario.antecipadoCentavos)}</strong> até 31/12/2026, o DAS
          continua <strong>{formatarBRL(cenario.dasCentavos)}</strong> (recebido e acerto entram na
          mesma base) — mas o buraco de caixa cai: faltaria reservar de outras fontes{' '}
          <strong>{formatarBRL(cenario.faltaAposAntecipacaoCentavos)}</strong> para 20/01/2027.
        </p>
        <div className="duas-colunas">
          <div>
            <h3>Acerto por vencimento</h3>
            <ul className="lista">
              {porVencimento.map((f) => (
                <li key={f.rotulo}><span>{f.rotulo}</span><strong>{formatarBRL(f.totalCentavos)}</strong><small>{f.qtd} item(ns)</small></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Concentração por cliente (acerto)</h3>
            {porCliente.length === 0 ? <p className="nota">Sem acerto no momento.</p> : (
              <ul className="lista">
                {porCliente.slice(0, 8).map((c) => (
                  <li key={c.cliente}>
                    <span>{c.cliente}</span><strong>{formatarBRL(c.totalCentavos)}</strong>
                    <progress max={10000} value={c.participacaoBps} aria-label={`Participação de ${c.cliente}`} />
                    <small>{formatarPercentual(c.participacaoBps)} do acerto · {c.qtd} item(ns)</small>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      <section className="painel" aria-label="Exportar">
        <h2>Relatório para o contador e backup</h2>
        <pre className="relatorio">{relatorioContador(estado)}</pre>
        <div className="acoes">
          <button type="button" onClick={() => baixar('das-dezembro-recebiveis.csv', exportarCSV(estado), 'text/csv;charset=utf-8')}>Exportar CSV</button>
          <button type="button" onClick={() => baixar('das-dezembro-relatorio.txt', relatorioContador(estado), 'text/plain;charset=utf-8')}>Baixar relatório (texto)</button>
          <button type="button" onClick={() => baixar('das-dezembro-backup.json', JSON.stringify(estado, null, 2), 'application/json')}>Backup JSON</button>
          <button type="button" onClick={() => jsonRef.current?.click()}>Restaurar backup JSON</button>
          <input ref={jsonRef} type="file" accept=".json,application/json" className="oculto" aria-label="Arquivo de backup JSON"
            onChange={(e) => {
              const arquivo = e.target.files?.[0];
              if (arquivo) void arquivo.text().then((texto) => {
                const parsed = importarJSON(texto);
                if (parsed) { setEstado(parsed); sincronizarCampos(parsed); setAviso('Backup restaurado.'); }
                else setAviso('Arquivo de backup inválido — nada foi alterado.');
              });
              e.target.value = '';
            }} />
          <button type="button" onClick={() => window.print()}>Imprimir</button>
          <button type="button" onClick={() => { const d = estadoDemo(); setEstado(d); sincronizarCampos(d); setAviso('Exemplo publicado restaurado.'); }}>Restaurar exemplo</button>
          <button type="button" onClick={() => { const v = estadoVazio(); setEstado(v); sincronizarCampos(v); setAviso('Dados limpos neste aparelho.'); }}>Limpar tudo</button>
        </div>
      </section>

      <footer className="rodape">
        <p>
          DAS Dezembro é um simulador local e gratuito de reserva de caixa. Não apura o DAS oficial,
          não transmite declaração e não substitui o contador — <strong>confirme com seu contador</strong>.
          Código aberto (MIT):{' '}
          <a href="https://github.com/ManoelVictorD/das-dezembro" target="_blank" rel="noreferrer">github.com/ManoelVictorD/das-dezembro</a>
        </p>
      </footer>
    </main>
  );
}
