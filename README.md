# 🥗 Meu Nutricionista IA

[![CI](https://github.com/alexandrealbuquerque000/Nutricionista-IA/actions/workflows/ci.yml/badge.svg)](https://github.com/alexandrealbuquerque000/Nutricionista-IA/actions/workflows/ci.yml)
[![Deploy](https://github.com/alexandrealbuquerque000/Nutricionista-IA/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/alexandrealbuquerque000/Nutricionista-IA/actions/workflows/deploy-pages.yml)
![Versão](https://img.shields.io/badge/vers%C3%A3o-1.0.0-emerald)
![Licença](https://img.shields.io/badge/licen%C3%A7a-MIT-blue)

Site de nutrição para usar de qualquer lugar, sem login e sem instalar nada:
cálculo metabólico, plano alimentar dinâmico, substituições, lista de compras
e impressão/PDF A4 em 2 folhas.

## 🌐 Usar agora

**https://alexandrealbuquerque000.github.io/Nutricionista-IA/**

## ✨ Funções

- **Metabolismo (Harris-Benedict):** TMB, gasto total por nível de atividade,
  meta calórica por objetivo, IMC e hidratação (35 ml/kg).
- **Plano de referência:** em torno de **1.800 kcal/dia**, com metas de
  **158 g de proteína, 158 g de carboidrato e 58 g de gordura** — tudo
  recalculável a partir do perfil informado.
- **Cardápio dinâmico:** refeições otimizadas para a meta, com troca rápida de
  itens, edição de refeições e variações de menu.
- **Tabela de substituições:** grupos de alimentos equivalentes por porção,
  com restrições (lactose, glúten, vegetariano/vegano etc.).
- **Fator de cocção cru × cozido:** quantidades convertidas entre peso cru e
  cozido (ex.: arroz ×2,50; frango ×0,72), inclusive na lista de compras.
- **Lista de compras semanal** gerada do plano, já em peso cru para comprar.
- **Exportação:** resumo em texto, impressão A4 em 2 folhas e PDF gerado no
  próprio navegador.
- **Tema claro/escuro** e layout responsivo para celular e computador.

## 🔒 Privacidade

Tudo fica **só no seu navegador** (`localStorage`): perfil, plano e
preferências nunca são enviados para servidor nenhum. Não há login, conta,
chave de API nem rastreamento. Limpar os dados do navegador apaga o estado
salvo. Veja [SECURITY.md](SECURITY.md).

> Ferramenta de organização alimentar pessoal; não substitui acompanhamento
> de nutricionista ou médico.

## 🛠️ Rodar localmente

Requer [Bun](https://bun.sh) (ou Node.js 20+ com npm).

```bash
bun install
bun run dev      # http://localhost:3000
bun test         # testes do motor nutricional
bun run lint     # checagem de tipos (tsc)
bun run build    # build de produção em dist/
```

## 🚀 Publicação

Push na `main` dispara o workflow **Deploy GitHub Pages**
(`.github/workflows/deploy-pages.yml`), que roda testes, build e publica em
`/Nutricionista-IA/`. O workflow **CI** valida testes, tipos e build em
pushes e pull requests.

## 📁 Estrutura

```
src/
  components/   telas e modais (metabolismo, dieta, macros, substituições…)
  data/         alimentos, grupos de substituição, menus e fatores de cocção
  types/        tipos do domínio nutricional
  utils/        motor de cálculo, formatação e exportação (PDF/impressão)
```

Detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Histórico em
[CHANGELOG.md](CHANGELOG.md). Como contribuir: [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 Licença

[MIT](LICENSE) © 2020 Alexandre Albuquerque.
