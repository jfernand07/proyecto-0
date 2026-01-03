# Script de configuración inicial para Windows PowerShell
# Ejecutar con: .\scripts\setup.ps1

Write-Host "🚀 Configuración inicial del Sistema de Trading" -ForegroundColor Cyan
Write-Host ""

# Verificar Node.js
Write-Host "📦 Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "   ✅ Node.js instalado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Node.js no encontrado. Por favor instálalo desde https://nodejs.org/" -ForegroundColor Red
    exit 1
}

# Verificar PostgreSQL
Write-Host "🗄️  Verificando PostgreSQL..." -ForegroundColor Yellow
try {
    $psqlVersion = psql --version
    Write-Host "   ✅ PostgreSQL instalado: $psqlVersion" -ForegroundColor Green
} catch {
    Write-Host "   ⚠️  PostgreSQL no encontrado en PATH. Asegúrate de que esté instalado." -ForegroundColor Yellow
}

# Verificar archivo .env
Write-Host "📝 Verificando archivo .env..." -ForegroundColor Yellow
if (Test-Path .env) {
    Write-Host "   ✅ Archivo .env encontrado" -ForegroundColor Green
} else {
    Write-Host "   ❌ Archivo .env no encontrado. Copiando desde .env.example..." -ForegroundColor Red
    if (Test-Path .env.example) {
        Copy-Item .env.example .env
        Write-Host "   ✅ Archivo .env creado. Por favor, edítalo con tus configuraciones." -ForegroundColor Green
    } else {
        Write-Host "   ❌ Archivo .env.example no encontrado" -ForegroundColor Red
    }
}

# Instalar dependencias
Write-Host "📥 Instalando dependencias..." -ForegroundColor Yellow
npm install

# Verificar que se puede compilar
Write-Host "🔨 Compilando proyecto..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -eq 0) {
    Write-Host "   ✅ Proyecto compilado correctamente" -ForegroundColor Green
} else {
    Write-Host "   ❌ Error al compilar el proyecto" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "✅ Configuración inicial completada!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos pasos:" -ForegroundColor Cyan
Write-Host "   1. Configura la base de datos PostgreSQL"
Write-Host "   2. Edita el archivo .env con tus credenciales"
Write-Host "   3. Crea la base de datos: CREATE DATABASE trading_system;"
Write-Host "   4. Ejecuta: npm run start:dev"
Write-Host ""
Write-Host "📚 Para más información, consulta SETUP.md" -ForegroundColor Cyan

