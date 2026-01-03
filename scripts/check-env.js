/**
 * Script para verificar que las variables de entorno estén configuradas correctamente
 * Ejecutar con: node scripts/check-env.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración de variables de entorno...\n');

const requiredVars = {
  'Base de Datos': [
    'DB_HOST',
    'DB_PORT',
    'DB_USERNAME',
    'DB_PASSWORD',
    'DB_DATABASE',
  ],
  'Aplicación': [
    'PORT',
    'NODE_ENV',
  ],
};

const optionalVars = {
  'Telegram (Opcional)': [
    'TELEGRAM_BOT_TOKEN',
    'TELEGRAM_CHAT_ID',
  ],
  'Email/SMTP (Opcional)': [
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_USER',
    'SMTP_PASS',
  ],
};

let hasErrors = false;

// Verificar variables requeridas
console.log('📋 Variables Requeridas:');
for (const [category, vars] of Object.entries(requiredVars)) {
  console.log(`\n${category}:`);
  for (const varName of vars) {
    const value = process.env[varName];
    if (value) {
      const displayValue = varName.includes('PASSWORD') ? '***' : value;
      console.log(`  ✅ ${varName}: ${displayValue}`);
    } else {
      console.log(`  ❌ ${varName}: NO CONFIGURADA`);
      hasErrors = true;
    }
  }
}

// Verificar variables opcionales
console.log('\n📋 Variables Opcionales:');
for (const [category, vars] of Object.entries(optionalVars)) {
  console.log(`\n${category}:`);
  for (const varName of vars) {
    const value = process.env[varName];
    if (value) {
      const displayValue = varName.includes('PASS') || varName.includes('TOKEN') ? '***' : value;
      console.log(`  ✅ ${varName}: ${displayValue}`);
    } else {
      console.log(`  ⚠️  ${varName}: No configurada (opcional)`);
    }
  }
}

// Verificar archivo .env
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  console.log('\n✅ Archivo .env encontrado');
} else {
  console.log('\n❌ Archivo .env NO encontrado');
  console.log('   Crea el archivo .env basándote en .env.example');
  hasErrors = true;
}

// Resumen
console.log('\n' + '='.repeat(50));
if (hasErrors) {
  console.log('❌ Hay errores en la configuración. Por favor, corrígelos.');
  process.exit(1);
} else {
  console.log('✅ Configuración verificada correctamente');
  process.exit(0);
}

