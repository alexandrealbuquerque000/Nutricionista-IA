# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/),
versionamento [SemVer](https://semver.org/lang/pt-BR/).

## [1.0.0] - 2026-12-12

### Adicionado
- Publicação como site no GitHub Pages (`/Nutricionista-IA/`), sem login.
- Workflows de CI (testes, tipos e build) e de deploy automático.
- README, CONTRIBUTING, SECURITY, LICENSE MIT, templates de issue/PR e
  documentação de arquitetura.

### Melhorado
- PDF (jsPDF) carregado sob demanda: a página abre sem baixar a biblioteca.
- Dependências não utilizadas removidas (`@google/genai`, `express`,
  `dotenv`, `motion`); ferramentas de build movidas para `devDependencies`.
- Script `bun test` para a suíte do motor nutricional (9 testes).
- Nome/versão do pacote coerentes (`nutricionista-ia`, 1.0.0).

### Removido
- `.env.example` com chave de API: o site não usa nenhuma chave nem servidor.
- HTML avulso não referenciado em `public/assets/aistudio/` (duplicata antiga
  que era copiada para o build; recuperável no histórico do Git).
