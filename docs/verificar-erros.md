execute este comando para verificar se o código está funcionando:

```bash
# Primeiro, limpe tudo
rm -rf node_modules package-lock.json .expo android docs
npm install

# Teste se o código compila localmente
npx expo start --no-dev --minify

# Se funcionar localmente, tente o build novamente
eas build --platform android --profile preview --clear-cache
```