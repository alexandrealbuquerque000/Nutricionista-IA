# Arquitetura

Site estático React + Vite + TypeScript + Tailwind, publicado no GitHub
Pages com base `/Nutricionista-IA/` (sobrescrevível via `VITE_BASE` em dev).

- `src/utils/nutritionEngine.ts` — motor puro e testável: Harris-Benedict,
  IMC, metas de macros, otimização do cardápio, restrições e lista de
  compras com conversão cru × cozido (`RAW_COOKING_FACTORS` em
  `src/data/foods.ts`).
- `src/data/` — base de alimentos, grupos de substituição e menus.
- `src/components/` — seções da tela e modais; estado único em `App.tsx`,
  persistido em `localStorage` (chave versionada).
- `src/utils/exportPdf.ts` — resumo em texto, folha de impressão A4 e PDF;
  jsPDF/autoTable via import dinâmico, fora do carregamento inicial.
- Testes em `src/utils/nutritionEngine.test.ts` (`bun test`).
