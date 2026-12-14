# Arquitetura — DAS Dezembro

```
┌─────────────────────────────┐      ┌──────────────────────────────┐
│ Renderer (React + Vite)     │ IPC  │ Main (Electron)              │
│ recebíveis, DAS c/ e s/     │◄────►│ janela sandbox, CSP header,  │
│ acerto, reserva, cenário,   │valid.│ estado JSON atômico 0600,    │
│ relatório p/ contador       │ Zod  │ sem rede                     │
└─────────────────────────────┘      └──────────────────────────────┘
        │ mesma interface
        ▼
  Demo web (GitHub Pages): estado no localStorage, exemplo publicado
  rotulado, CSP connect-src 'none'.
```

- `src/lib/anexos.ts` — tabelas dos Anexos I–V como dados versionados e
  editáveis, com fonte (LC 123/2006, redação da LC 155/2016) e data de
  conferência.
- `src/lib/core.ts` — núcleo puro: classificação do acerto
  (Resolução CGSN 196/2026, art. 144-C), alíquota efetiva, DAS com/sem
  acerto, reserva para 20/01/2027, alerta de faixa/limite, cenário de
  antecipação, concentração, CSV import/export, relatório do contador.
  Dinheiro em centavos, alíquota em pontos base.
- `src/lib/validate.ts` — schemas Zod do estado (renderer + main).
- `src/lib/demo.ts` — exemplo publicado rotulado (50 mil + 120 mil →
  DAS 17.952 vs 5.280), empresa/clientes fictícios.
- `electron/main.ts` / `preload.ts` — IPC mínimo validado, sandbox,
  contextIsolation, navegação externa restrita.
- Persistência: desktop = arquivo JSON local; web = localStorage.
  Nenhuma requisição de rede em nenhum dos dois.
