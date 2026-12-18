# futmoleque-web

Front web do FutMoleque, o app para organizar peladas.

- Stack: React + Vite + TypeScript, React Router, TanStack Query, CSS próprio com variáveis, cliente gerado do OpenAPI da API (openapi-typescript + openapi-fetch) e testes Vitest.
- Tarefas nas [Issues](https://github.com/futmoleque/futmoleque-web/issues), um milestone por marco.

## Como contribuir

Leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes do primeiro commit.

## Como rodar (PC)

```bash
npm install
npm run dev      # http://localhost:5173
npm run lint     # oxlint
npm test         # Vitest
npm run build
```

Estrutura: `src/paginas` (uma tela por arquivo), `src/layout`, `src/estilos` (`variaveis.css` com a paleta; use sempre as variáveis).
