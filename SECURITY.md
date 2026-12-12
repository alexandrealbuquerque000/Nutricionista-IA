# Segurança e privacidade

- Site 100% estático, sem login, sem servidor e sem chave de API.
- Dados do usuário (perfil, plano, preferências) ficam apenas no
  `localStorage` do navegador; nada é enviado para fora.
- Texto digitado pelo usuário é escapado antes de ir para a folha de
  impressão/PDF, evitando injeção de HTML.
- Achou um problema? Abra uma issue no repositório descrevendo o caso, sem
  incluir dados pessoais.
