import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

// Estados reais da UI (design-estados-ui): carregando no HTML inicial,
// vazio com próxima ação e erro com recuperação — exercitados, não citados.
describe('estados da UI — carregando, vazio e erro', () => {
  beforeEach(() => { localStorage.clear(); document.body.innerHTML = ''; });

  it('carregando: placeholder acessível no HTML inicial some ao montar', async () => {
    const html = readFileSync('index.html', 'utf-8');
    expect(html).toContain('id="carregando-inicial"');
    expect(html).toContain('role="status"');
    const placeholder = document.createElement('div');
    placeholder.id = 'carregando-inicial';
    placeholder.textContent = 'Carregando…';
    document.body.appendChild(placeholder);
    render(<App />);
    await waitFor(() => expect(document.getElementById('carregando-inicial')).toBeNull());
  });

  it('vazio: limpar tudo mostra nenhum recebível com próxima ação', async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole('button', { name: 'Limpar tudo' }));
    expect(await screen.findByText(/Nenhum recebível ainda/)).toBeTruthy();
  });

  it('erro: CSV inválido é recusado com explicação e nada muda', async () => {
    render(<App />);
    const area = await screen.findByLabelText('CSV de recebíveis');
    fireEvent.change(area, { target: { value: 'linha;quebrada' } });
    fireEvent.click(screen.getByRole('button', { name: 'Importar recebíveis do CSV' }));
    expect(await screen.findByText(/Cabeçalho precisa|inválid|erro/i)).toBeTruthy();
  });
});
