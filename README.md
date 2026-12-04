# JobsNow mobile

O app do JobsNow para celular (Android e iOS), em React Native com Expo (SDK 58) e Expo Router. Usa as mesmas APIs do
front web (`jn_frontend_calistrato-react`): não tem backend próprio.

## Rodar

```bash
npm install
cp .env.example .env.local   # e ponha os endereços das APIs
npx expo start               # QR code: abra no app Expo Go do celular
npx expo start --web         # no navegador
```

As APIs ficam em `http://localhost:8081` (vis: currículos, vagas, estatísticas) e `http://localhost:8082` (login e
chamados). No celular físico, use o IP do computador na rede local no `.env.local`.

## Checar antes de commitar

```bash
npx tsc --noEmit
npx expo lint
```

## Estrutura

```
src/app/              rotas (cada arquivo é uma tela)
  _layout.tsx         pilha raiz: carrega a sessão, abre o login a cada 401
  login.tsx           login (modal), os 5 passos do ModalLogin do web
  (tabs)/             as abas: Início, Currículos, Estatísticas, Meus dados
src/api/http.ts       o JnAjax do web: sessão nos cabeçalhos, tratamento por status HTTP, retry do 401 após o login
src/auth/             sessão (armazenamento seguro), requisições e validações do login
src/components/ui/    componentes base (Screen, Button, TextField, MessageBox, OptionGroup, MenuList)
src/constants/theme.ts as cores do web (#4361ee, #805dca...)
```
