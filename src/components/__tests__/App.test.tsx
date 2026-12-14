import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

describe('App (demonstração — exemplo publicado)', () => {
  beforeEach(() => { localStorage.clear(); });

  it('mostra a base legal e o DAS do exemplo (17.952 vs 5.280)', async () => {
    render(<App />);
    expect((await screen.findAllByText(/Resolução CGSN nº 196\/2026/)).length).toBeGreaterThan(0);
    expect(screen.getByText('DAS de dezembro com acerto')).toBeTruthy();
    expect(screen.getAllByText(/R\$ 17\.952,00/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/R\$ 5\.280,00/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/confirme com seu contador/i).length).toBeGreaterThan(0);
  });

  it('importa CSV de recebíveis e recalcula o acerto', async () => {
    render(<App />);
    const area = await screen.findByLabelText('CSV de recebíveis');
    fireEvent.change(area, { target: { value: 'cliente;descricao;valor;vencimento;recebido_em\nCliente Novo;Parcela;10.000,00;15/01/2027;' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar recebíveis do CSV' }));
    expect(await screen.findByText(/1 recebível\(is\) importado\(s\)/)).toBeTruthy();
    expect(screen.getAllByText('Cliente Novo').length).toBeGreaterThan(0);
  });

  it('adiciona recebível pelo formulário', async () => {
    render(<App />);
    fireEvent.change(await screen.findByPlaceholderText('Ex.: Cliente A'), { target: { value: 'Cliente Manual' } });
    fireEvent.change(screen.getByPlaceholderText('10.000,00'), { target: { value: '2.000,00' } });
    fireEvent.change(screen.getByPlaceholderText('15/01/2027'), { target: { value: '10/02/2027' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar recebível' }));
    expect((await screen.findAllByText('Cliente Manual')).length).toBeGreaterThan(0);
  });

  it('marcar recebido até 31/12 tira do acerto', async () => {
    render(<App />);
    const botoes = await screen.findAllByRole('button', { name: 'Marcar recebido até 31/12' });
    fireEvent.click(botoes[0]);
    expect((await screen.findAllByText(/recebido em dezembro/)).length).toBeGreaterThan(0);
  });

  it('cenário de antecipação aparece', async () => {
    render(<App />);
    expect(await screen.findByText(/E se eu receber parte antes de 31\/12\?/)).toBeTruthy();
    expect(screen.getByLabelText('Percentual do acerto antecipado')).toBeTruthy();
  });
});
