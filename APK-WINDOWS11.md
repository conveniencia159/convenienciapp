# Gerar o APK do ConveniênciaApp no Windows 11 (CMD)

O APK é o aplicativo para Android. O Capacitor já está no projeto
(`capacitor.config.ts`, appId `com.conveniencia.app`, pasta `android/`).

## O que precisa instalar antes (uma vez só)

1. **Node.js LTS** — https://nodejs.org — marque "Add to PATH" na instalação.
2. **Java JDK 17** — https://adoptium.net — baixe o JDK 17 (Temurin).
   Depois de instalar, crie a variável de ambiente `JAVA_HOME` apontando
   para a pasta do JDK, por exemplo `C:\Program Files\Eclipse Adoptium\jdk-17.0.XX`.
3. **Android Studio** — https://developer.android.com/studio
   Na primeira abertura ele baixa o Android SDK. Anote a pasta do SDK
   (geralmente `C:\Users\SEU-USUARIO\AppData\Local\Android\Sdk`) e crie
   a variável de ambiente `ANDROID_HOME` com esse caminho.
4. Feche e reabra o CMD depois de instalar tudo.

## Passo a passo no CMD

```cmd
:: 1. Entre na pasta do projeto (troque o caminho pela sua pasta)
cd D:\ConvenienciaApp

:: 2. Instale as dependências (só na primeira vez)
npm install

:: 3. Gere a versão web do app
npm run build

:: 4. Copie a versão web para dentro do projeto Android
npx cap sync

:: 5. Entre na pasta Android e gere o APK
cd android
gradlew.bat assembleDebug
```

## Onde fica o APK

```
android\app\build\outputs\apk\debug\app-debug.apk
```

Renomeie para `conveniencia-app.apk`.

## Colocar o APK no ar e gerar o QR Code

1. Copie o arquivo `conveniencia-app.apk` para a pasta `public/` do projeto
   (crie a pasta se ela não existir).
2. Suba o projeto no GitHub como antes. O Cloudflare publica de novo
   sozinho e o APK fica neste link:
   `https://convenienciapp.conveniencia159.workers.dev/conveniencia-app.apk`
3. No app, entre como **Administrador > QR Code do app**, cole esse link
   e toque em **Gerar QR Code**. Depois é só **Imprimir** e pregar na parede.
4. O cliente aponta a câmera do celular para o QR Code, baixa o APK e
   instala (o Android pede para permitir instalar de fontes desconhecidas
   uma vez só, porque não veio da Play Store).

## Se der erro

- `JAVA_HOME is not set` — o JDK 17 não foi instalado ou a variável
  `JAVA_HOME` não foi criada. Refaça o passo 2.
- `SDK location not found` — a variável `ANDROID_HOME` não aponta para
  a pasta do SDK. Refaça o passo 3.
- `gradlew.bat` não encontrado — você não está dentro da pasta `android/`.
  Volte com `cd ..` e entre de novo com `cd android`.
- Depois de qualquer mudança no app (novo zip), repita os passos
  3, 4 e 5 para gerar um APK novo.
