# futmoleque-web

Front web do FutMoleque, o app para organizar peladas.

- Stack: React + Vite + TypeScript, React Router, TanStack Query, CSS próprio com variáveis, cliente gerado do OpenAPI da API (openapi-typescript + openapi-fetch) e testes Vitest.
- Tarefas nas [Issues](https://github.com/futmoleque/futmoleque-web/issues), um milestone por marco.

## Como contribuir

Leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes do primeiro commit.

## Como rodar (PC)

Precisa do clone `futmoleque-api` ao lado deste (com os segredos do README dele). `npm run dev` sempre sobe a API e o front juntos (a API sobe o Vite desta pasta); se um dos dois cair com erro, os dois param: corrija o erro e rode de novo. Se o `npm run dev` morrer, a API e o Vite param junto.

```bash
npm install
npm run dev      # API (http://localhost:5000) e front (http://localhost:5173) juntos
npm run dev:web  # só o front
npm run lint     # oxlint
npm test         # Vitest
npm run build
```

Estrutura: `src/paginas` (uma tela por arquivo), `src/layout`, `src/componentes`, `src/sessao` (JWT e perfil com TanStack Query), `src/estilos` (`variaveis.css` com a paleta; use sempre as variáveis) e `src/api`.

Cliente da API: `src/api/esquema.ts` é gerado do contrato (`futmoleque-api/contrato/openapi.json`, clone ao lado) com `npm run gerar:api`; não edite à mão. A URL da API vem de `VITE_API_URL` (padrão http://localhost:5000).
