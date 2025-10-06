#!/bin/bash
echo "🚀 FAMILY EMOTIONS - BUILD AAB AUTOMÁTICO"
echo "=========================================="

# Verificar se está no diretório correto
if [ ! -f "app.json" ]; then
    echo "❌ Execute este script no diretório /app/frontend"
    exit 1
fi

# Fazer login (você precisará inserir suas credenciais)
echo "📝 Fazendo login na Expo..."
eas login

# Verificar login
if eas whoami | grep -q "nunoinacio"; then
    echo "✅ Login bem-sucedido como nunoinacio"
else
    echo "❌ Login falhou. Verifique suas credenciais."
    exit 1
fi

# Iniciar build AAB
echo "🏗️ Iniciando build AAB de produção..."
eas build --platform android --profile production --non-interactive

echo "🎉 Build iniciado! Você receberá o link de download em breve."
echo "📱 Monitore o progresso em: https://expo.dev/accounts/nunoinacio/projects/family-emotions/builds"