# CAchou Mobile

Aplicativo mobile do CAchou em Expo + React Native. O mobile mantém as mesmas funções do cliente desktop e utiliza as mesmas rotas REST do backend Spring Boot.

## Requisitos

- Node.js **20.19.4** (versão indicada para evitar o erro de resolução do Metro observado com Node 22.16.0).
- npm 10 ou superior.
- Backend CAchou iniciado na porta 8080 (ou endereço configurado na tela Servidor).

> A versão Node 22.16.0 que estava sendo usada apresentou um erro de resolução interna do Metro (`TerminalReporter`). Para evitar esse problema neste projeto, use a versão indicada em `.nvmrc`.

## Instalação no Windows (PowerShell)

Abra o terminal nesta pasta `mobile`:

```powershell
node -v
npm -v
npm install
npx expo-doctor
```

Se você já tiver `node_modules` de uma instalação anterior, feche o Expo e remova a pasta `node_modules` antes de executar `npm install`. Não reutilize um `package-lock.json` antigo: ele foi removido porque continha versões diferentes dos pacotes Metro. O `package.json` fixa a mesma versão para os pacotes Metro relacionados.

## Executar no navegador

```powershell
npx expo start --web --clear
```

## Executar no Android / Expo Go

```powershell
npx expo start --clear
```

Leia o QR Code pelo Expo Go. O celular e o computador devem estar na mesma rede Wi-Fi.

## Endereço do backend

O app tenta usar, nesta ordem:

1. Endereço configurado em **Servidor** na tela de login.
2. Variável `EXPO_PUBLIC_API_URL` no arquivo `.env`.
3. IP do computador que está executando o Expo, porta `8080`.
4. `http://localhost:8080` como último recurso.

Para configurar manualmente, copie `.env.example` para `.env` e informe o endereço correto:

```env
EXPO_PUBLIC_API_URL=http://192.168.0.10:8080
```

Troque `192.168.0.10` pelo IP local do computador que executa o backend. No celular físico, `localhost` não aponta para o computador.

## Organização do código

- `src/app`: telas e navegação.
- `src/components`: componentes visuais reutilizáveis.
- `src/hooks`: lógica reutilizável das telas.
- `src/lib/api.ts`: chamadas HTTP para o backend.
- `src/lib/config.ts`: endereço do backend.
- `src/state`: autenticação e avisos.
- `src/theme`: cores e temas visuais.

## Funcionalidades

- Login, cadastro, recuperação e redefinição de senha.
- Feed de itens perdidos e encontrados, busca, filtros e paginação.
- Publicação de item com categoria, subtipo, local, descrição e foto.
- Comentários nas publicações.
- Perfil, foto, dados escolares e estatísticas.
- Configurações, tema, alteração de senha e histórico.
- Sessão autenticada com token JWT.

## Verificações

```powershell
npx expo-doctor
npm run typecheck
npm run web
```

O `typecheck` verifica os tipos TypeScript. O `expo-doctor` verifica a configuração e a compatibilidade das dependências. A validação final de execução deve ser feita com o backend ligado.
