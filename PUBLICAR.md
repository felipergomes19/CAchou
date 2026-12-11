# Como publicar o CAchou?

Ordem: **1) API na nuvem → 2) APK do celular → 3) Instalador do desktop.**

## 1. API (Render + Supabase)
1. Crie conta em render.com e **New > Blueprint** apontando para este repositório (usa o `render.yaml`).
2. Preencha as variáveis pedidas. As importantes: `ACHOU_DB_USER` e `ACHOU_DB_PASSWORD` (do Supabase).
3. Quando terminar, anote a URL (ex.: `https://achou-api.onrender.com`). Teste abrindo `URL/api/cursos` no navegador.
4. Plano grátis "dorme" quando fica parado: o 1º acesso demora ~50 s.

## 2. Celular (APK)
Opção A — no seu computador:
```bash
cd ca-achou/ca-achou/mobile
# troque SEU-APP.onrender.com pela URL real em eas.json (2 lugares)
npm install -g eas-cli
eas login
eas init            # vincula o projeto à sua conta Expo (grava o projectId no app.json)
eas build -p android --profile preview
```
No fim sai um link para baixar o `.apk`; é só enviar para as pessoas instalarem..

Opção B — pelo GitHub: crie o segredo `EXPO_TOKEN`, faça o `eas init` uma vez localmente (e dê commit no app.json)
e rode **Actions > Mobile APK > Run workflow**.

Play Store: use `--profile production` (gera .aab) e uma conta de desenvolvedor (US$ 25, paga uma vez).

## 3. Desktop (Windows)
1. No GitHub: **Settings > Secrets and variables > Actions > Variables > New variable**
   `ACHOU_API_URL` = a URL da API (ex.: `https://achou-api.onrender.com`).
2. **Actions > Desktop > Run workflow** (ou `git tag v1.0.0 && git push --tags`).
3. Em alguns minutos aparece em **Releases** o `CAchou-Windows-1.0.0.zip` (portátil: extrair e abrir `CAchou.exe`)
   e, se o build do instalador funcionar, o `CAchou-1.0.0.exe`.
Para Mac/Linux, o `jpackage` precisa rodar nesse sistema.

> A Vercel NÃO serve para o desktop (JavaFX) nem para a API (Spring). Ela só hospeda sites.
