# Guía de Configuración Inicial

Esta guía te ayudará a configurar el sistema de trading automatizado paso a paso.

## 📋 Pre-requisitos

1. **Node.js** (v18 o superior)
   ```bash
   node --version
   ```

2. **PostgreSQL** (v12 o superior)
   ```bash
   psql --version
   ```

3. **npm** o **yarn**
   ```bash
   npm --version
   ```

## 🚀 Pasos de Configuración

### Paso 1: Instalar Dependencias

```bash
npm install
```

### Paso 2: Configurar Base de Datos PostgreSQL

#### 2.1. Iniciar PostgreSQL
Asegúrate de que PostgreSQL esté corriendo en tu sistema.

#### 2.2. Crear la Base de Datos

**Opción A: Desde línea de comandos**
```bash
# Windows
psql -U postgres
CREATE DATABASE trading_system;
\q

# Linux/Mac
sudo -u postgres psql
CREATE DATABASE trading_system;
\q
```

**Opción B: Usando pgAdmin**
1. Abre pgAdmin
2. Conéctate al servidor PostgreSQL
3. Click derecho en "Databases" → "Create" → "Database"
4. Nombre: `trading_system`
5. Click "Save"

### Paso 3: Configurar Variables de Entorno

El archivo `.env` ya está creado con valores por defecto. Si necesitas modificar algo:

1. Edita el archivo `.env`
2. Ajusta las credenciales de PostgreSQL si son diferentes:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=tu_contraseña
   DB_DATABASE=trading_system
   ```

### Paso 4: (Opcional) Configurar Telegram

Para recibir notificaciones por Telegram:

1. Abre Telegram y busca **@BotFather**
2. Envía el comando `/newbot`
3. Sigue las instrucciones para crear tu bot
4. Copia el **token** que te proporciona
5. Para obtener tu **Chat ID**:
   - Busca **@userinfobot** en Telegram
   - Envía cualquier mensaje
   - Copia el ID que te proporciona
6. Actualiza `.env`:
   ```env
   TELEGRAM_BOT_TOKEN=tu_token_aqui
   TELEGRAM_CHAT_ID=tu_chat_id_aqui
   ```

### Paso 5: (Opcional) Configurar Email

Para recibir notificaciones por email:

1. **Gmail** (recomendado para pruebas):
   - Si tienes 2FA activado, crea una "Contraseña de aplicación":
     - Ve a: https://myaccount.google.com/apppasswords
     - Selecciona "Correo" y "Otro (nombre personalizado)"
     - Ingresa "Trading System" como nombre
     - Copia la contraseña generada
   - Actualiza `.env`:
     ```env
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=tu_email@gmail.com
     SMTP_PASS=tu_contraseña_de_aplicacion
     ```

2. **Otro proveedor SMTP**:
   - Ajusta `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, y `SMTP_PASS` según tu proveedor

### Paso 6: Compilar el Proyecto

```bash
npm run build
```

### Paso 7: Iniciar la Aplicación

**Modo Desarrollo** (con hot-reload):
```bash
npm run start:dev
```

**Modo Producción**:
```bash
npm run start:prod
```

Deberías ver:
```
Application is running on: http://localhost:3000
```

### Paso 8: Verificar que Funciona

#### 8.1. Verificar Endpoint Principal
```bash
curl http://localhost:3000
```

O abre en tu navegador: http://localhost:3000

#### 8.2. Verificar Base de Datos
Las tablas deberían crearse automáticamente. Para verificarlo:

```bash
psql -U postgres -d trading_system
\dt
```

Deberías ver todas las tablas listadas.

### Paso 9: Configurar el Sistema (Primera Vez)

#### 9.1. Configurar Mercado

```bash
curl -X POST http://localhost:3000/config/market \
  -H "Content-Type: application/json" \
  -d '{
    "market": "FOREX",
    "pair": "EUR/USD",
    "timeframe": "H4",
    "riskPerTrade": 2.0,
    "minRiskReward": 1.5,
    "considerNews": true
  }'
```

#### 9.2. Bloquear Configuración de Mercado

Después de configurar, bloquea la configuración para que no se pueda cambiar:

```bash
# Primero obtén el ID de la configuración
curl http://localhost:3000/config/market

# Luego usa el ID para bloquearla
curl -X PUT http://localhost:3000/config/market/{ID}/lock
```

#### 9.3. Configurar Gestión de Riesgo

```bash
curl -X POST http://localhost:3000/config/risk \
  -H "Content-Type: application/json" \
  -d '{
    "riskPercentPerTrade": 2.0,
    "maxDailyDrawdown": 5.0,
    "maxDailyTrades": 3,
    "maxPositionSize": 10000
  }'
```

## 📝 Próximos Pasos

1. **Importar Datos Históricos**: Necesitas datos históricos para calcular indicadores y ejecutar backtests
2. **Ejecutar Backtest**: Prueba tu estrategia con datos históricos
3. **Analizar Mercado**: Usa el endpoint de análisis para obtener decisiones del sistema
4. **Configurar Ejecución Automática**: (Solo en modo demo) Conecta el broker demo

## 🔍 Solución de Problemas

### Error: Cannot connect to database
- Verifica que PostgreSQL esté corriendo
- Verifica las credenciales en `.env`
- Verifica que la base de datos `trading_system` exista

### Error: Port already in use
- Cambia el `PORT` en `.env` a otro valor (ej: 3001)
- O termina el proceso que está usando el puerto 3000

### Error: Telegram notifications not working
- Verifica que `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID` estén configurados
- Asegúrate de haber iniciado el bot con `/start` en Telegram
- Verifica los logs de la aplicación para más detalles

### Error: Email notifications not working
- Para Gmail, usa una "Contraseña de aplicación" si tienes 2FA
- Verifica que `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, y `SMTP_PASS` estén correctos
- Verifica los logs de la aplicación para más detalles

## 📚 Documentación Adicional

- [README.md](./README.md) - Documentación general del proyecto
- [API Documentation](#) - Documentación de la API (pendiente)

## 🆘 Soporte

Si encuentras problemas, revisa los logs de la aplicación o crea un issue en el repositorio.

