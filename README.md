# Sistema de Trading Automatizado - NestJS

Sistema completo de trading automatizado construido con NestJS y PostgreSQL que implementa análisis técnico, detección de setups, cálculo de probabilidades y ejecución automática de trades.

## 🚀 Características

### ÉPICA 0 - Definición del Sistema
- ✅ Configuración de mercado (Forex EUR/USD H4)
- ✅ Gestión de riesgo configurable
- ✅ Soporte para análisis de noticias (configurable)

### ÉPICA 1 - Datos y Backtest
- ✅ Importación de datos históricos OHLCV
- ✅ Cálculo de indicadores técnicos (EMA 50/200, RSI 14, ADX 14, ATR 14)
- ✅ Detección de tendencia D1
- ✅ Detección de setups H4
- ✅ Backtest con métricas completas

### ÉPICA 2 - Decision Engine
- ✅ Factores de probabilidad (tendencia, setup, momentum, volatilidad, sesión)
- ✅ Cálculo de probabilidad final (0-100%)
- ✅ Clasificación de decisiones (EXECUTE ≥58%, ALERT 55-57%, IGNORE <55%)

### ÉPICA 3 - Alertas
- ✅ Generación de alertas estructuradas
- ✅ Notificaciones por Telegram/Email

### ÉPICA 4 - IA como API
- ✅ Endpoint de análisis de mercado
- ✅ Capa de razonamiento con IA

### ÉPICA 5 - Ejecución Automática
- ✅ Conexión a broker (modo demo)
- ✅ Ejecución solo de trades aprobados

## 📋 Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

## 🔧 Instalación

1. Clonar el repositorio
```bash
git clone <repository-url>
cd proyecto-0
```

2. Instalar dependencias
```bash
npm install
```

3. Configurar variables de entorno
```bash
cp .env.example .env
```

Editar `.env` con tus configuraciones:
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=trading_system

# Application
PORT=3000
NODE_ENV=development

# Telegram (opcional)
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=your_chat_id

# Email (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASS=your_password

# News API (opcional - para análisis de noticias)
# Obtén tu API key gratuita en: https://newsapi.org/
NEWS_API_KEY=your_news_api_key
```

4. Crear la base de datos PostgreSQL
```sql
CREATE DATABASE trading_system;
```

5. Iniciar la aplicación
```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## 📚 API Endpoints

### Configuración (ÉPICA 0)

#### Crear configuración de mercado
```http
POST /config/market
Content-Type: application/json

{
  "market": "FOREX",
  "pair": "EUR/USD",
  "timeframe": "H4",
  "riskPerTrade": 2.0,
  "minRiskReward": 1.5,
  "considerNews": true
}
```

#### Crear gestión de riesgo
```http
POST /config/risk
Content-Type: application/json

{
  "riskPercentPerTrade": 2.0,
  "maxDailyDrawdown": 5.0,
  "maxDailyTrades": 3,
  "maxPositionSize": 10000
}
```

### Datos y Backtest (ÉPICA 1)

#### Importar datos históricos
```http
POST /data/historical/:pair/:timeframe
Content-Type: application/json

[
  {
    "timestamp": "2023-01-01T00:00:00Z",
    "open": 1.0500,
    "high": 1.0520,
    "low": 1.0490,
    "close": 1.0510,
    "volume": 1000,
    "spread": 0.0002
  }
]
```

#### Calcular indicadores
```http
POST /data/indicators/:pair/:timeframe/calculate
```

#### Ejecutar backtest
```http
POST /data/backtest/:pair
Content-Type: application/json

{
  "riskPercent": 2.0,
  "minRiskReward": 1.5
}
```

### Noticias (NUEVO)

#### Obtener noticias Forex
```http
GET /news/forex?pair=EUR/USD&hours=24
```

#### Obtener noticias relevantes
```http
GET /news/relevant/:pair?minImpact=MEDIUM
```

#### Obtener noticias recientes
```http
GET /news/recent?hours=12&pair=EUR/USD
```

#### Crear noticia manualmente
```http
POST /news
Content-Type: application/json

{
  "title": "Fed anuncia aumento de tasas",
  "description": "...",
  "category": "CENTRAL_BANK",
  "impact": "HIGH",
  "sentiment": "BEARISH",
  "pair": "EUR/USD",
  "publishedAt": "2024-01-02T10:00:00Z"
}
```

### Análisis (ÉPICA 4)

#### Analizar mercado
```http
GET /analysis/:pair
```
Nota: Si `considerNews: true` en la configuración, incluirá análisis de noticias automáticamente.

#### Análisis con IA
```http
POST /analysis/:pair/ai
Content-Type: application/json

{
  "context": {}
}
```

### Ejecución (ÉPICA 5)

#### Conectar broker
```http
POST /execution/broker/connect
Content-Type: application/json

{
  "isDemo": true
}
```

#### Ejecutar trade
```http
POST /execution/trade/:decisionId
Content-Type: application/json

{
  "accountBalance": 10000
}
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📁 Estructura del Proyecto

```
src/
├── config/           # Configuración de base de datos
├── entities/         # Entidades TypeORM
├── modules/
│   ├── config/       # ÉPICA 0: Configuración
│   ├── data/         # ÉPICA 1: Datos y Backtest
│   ├── decision/     # ÉPICA 2: Decision Engine
│   ├── alerts/       # ÉPICA 3: Alertas
│   ├── analysis/     # ÉPICA 4: Análisis e IA
│   └── execution/    # ÉPICA 5: Ejecución
└── main.ts           # Punto de entrada
```

## 🔒 Seguridad

- Las credenciales se almacenan en variables de entorno
- Validación de datos con class-validator
- Gestión de riesgo integrada en la ejecución

## 📝 Notas

- El sistema está configurado para modo demo por defecto
- Para producción, configurar las variables de entorno apropiadas
- La integración con broker real requiere implementación adicional
- La integración con IA requiere configuración de API key

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request.

## 📄 Licencia

Este proyecto es privado.
