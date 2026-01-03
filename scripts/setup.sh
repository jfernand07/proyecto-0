#!/bin/bash
# Script de configuración inicial para Linux/Mac
# Ejecutar con: chmod +x scripts/setup.sh && ./scripts/setup.sh

echo "🚀 Configuración inicial del Sistema de Trading"
echo ""

# Verificar Node.js
echo "📦 Verificando Node.js..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node --version)
    echo "   ✅ Node.js instalado: $NODE_VERSION"
else
    echo "   ❌ Node.js no encontrado. Por favor instálalo desde https://nodejs.org/"
    exit 1
fi

# Verificar PostgreSQL
echo "🗄️  Verificando PostgreSQL..."
if command -v psql &> /dev/null; then
    PSQL_VERSION=$(psql --version)
    echo "   ✅ PostgreSQL instalado: $PSQL_VERSION"
else
    echo "   ⚠️  PostgreSQL no encontrado. Asegúrate de que esté instalado."
fi

# Verificar archivo .env
echo "📝 Verificando archivo .env..."
if [ -f .env ]; then
    echo "   ✅ Archivo .env encontrado"
else
    echo "   ❌ Archivo .env no encontrado. Copiando desde .env.example..."
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "   ✅ Archivo .env creado. Por favor, edítalo con tus configuraciones."
    else
        echo "   ❌ Archivo .env.example no encontrado"
    fi
fi

# Instalar dependencias
echo "📥 Instalando dependencias..."
npm install

# Verificar que se puede compilar
echo "🔨 Compilando proyecto..."
npm run build
if [ $? -eq 0 ]; then
    echo "   ✅ Proyecto compilado correctamente"
else
    echo "   ❌ Error al compilar el proyecto"
    exit 1
fi

echo ""
echo "✅ Configuración inicial completada!"
echo ""
echo "📋 Próximos pasos:"
echo "   1. Configura la base de datos PostgreSQL"
echo "   2. Edita el archivo .env con tus credenciales"
echo "   3. Crea la base de datos: CREATE DATABASE trading_system;"
echo "   4. Ejecuta: npm run start:dev"
echo ""
echo "📚 Para más información, consulta SETUP.md"

