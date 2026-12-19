# Deploy do front

- Produção: https://futmoleque.pages.dev (Cloudflare Pages, projeto `futmoleque`, plano grátis).
- Cada push na `main` gera build (`npm run build`, saída `dist`) e publica. Node pela `.node-version`.
- A URL da API vem do `.env.production` (`VITE_API_URL=https://futmoleque-api.onrender.com`); não é segredo.
- Previews de PR desligados: o CORS da API só libera a origem de produção.
- Rotas diretas (ex.: `/perfil`) funcionam porque não há `404.html` na raiz: o Pages devolve o `index.html`.
- A API dorme após 15 min sem uso; ao abrir o site, se `/saude` demorar mais de 3 s, aparece o aviso "Acordando o servidor".
- Desfazer: Rollback no painel do Pages. Guia completo (API, banco, zerar dados) em futmoleque-api/docs/deploy.md.
