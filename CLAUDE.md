@AGENTS.md

# JobsNow mobile

App React Native (Expo SDK 58, Expo Router) que reproduz as telas do front web `../jn_frontend_calistrato-react` para
celular. Não tem backend próprio: chama as APIs vis (8081) e login (8082), endereços em `EXPO_PUBLIC_VIS_API_URL` e
`EXPO_PUBLIC_LOGIN_API_URL` (`src/config/api.ts`).

## Regras

- Cada tela nova parte da tela equivalente do web: mesmas requisições, mesmos status HTTP tratados, mesmos textos.
- Requisições sempre por `request()` de `src/api/http.ts`, tratadas com `dispatch(response, { 200: ..., otherwise: ... })`.
  Caminhos com `{email}` recebem o e-mail da sessão. Nunca `fetch` direto numa tela.
- Toda tela dentro de `Screen` (`src/components/ui/screen.tsx`): área segura, teclado e coluna centralizada de
  `MaxContentWidth` em telas largas. Cores de `src/constants/theme.ts`; nada de cor solta.
- Áreas de toque com ao menos 48 de altura; escolhas entre poucas opções por `OptionGroup`, não por select.
- Pacotes só por `npx expo install`.
- Antes de commitar: `npx tsc --noEmit` e `npx expo lint` sem erros.

## Commits

Título curto, em português, sem corpo e sem linhas de assinatura ou co-autoria (como no front web).
