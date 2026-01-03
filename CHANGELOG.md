# Changelog

Todos los cambios notables en este proyecto serán documentados en este archivo.

## [1.0.0] - 2024-01-02

### ✨ Características Implementadas

#### ÉPICA 0 - Definición del Sistema
- ✅ Configuración de mercado (Forex EUR/USD H4)
- ✅ Gestión de riesgo configurable
- ✅ Sistema de bloqueo de configuración para evitar cambios

#### ÉPICA 1 - Datos y Backtest
- ✅ Importación de datos históricos OHLCV (H4 y D1)
- ✅ Cálculo de indicadores técnicos (EMA 50/200, RSI 14, ADX 14, ATR 14)
- ✅ Detección de tendencia D1 (EMA50 > EMA200)
- ✅ Detección de setups H4 (Pullback EMA50, RSI 40-60, ADX > 20)
- ✅ Sistema de backtest completo con métricas

#### ÉPICA 2 - Decision Engine
- ✅ Factores de probabilidad (tendencia, setup, momentum, volatilidad, sesión)
- ✅ Cálculo de probabilidad final (0-100%)
- ✅ Clasificación de decisiones (≥58% EXECUTE, 55-57% ALERT, <55% IGNORE)

#### ÉPICA 3 - Alertas
- ✅ Generación de alertas estructuradas
- ✅ Notificaciones por Telegram
- ✅ Notificaciones por Email (SMTP)

#### ÉPICA 4 - IA como API
- ✅ Endpoint de análisis de mercado
- ✅ Estructura para capa de razonamiento con IA

#### ÉPICA 5 - Ejecución Automática
- ✅ Conexión a broker (modo demo)
- ✅ Ejecución solo de trades aprobados
- ✅ Gestión de riesgo integrada

### 🔧 Configuración y Documentación
- ✅ Archivo .env.example con todas las variables necesarias
- ✅ Scripts de configuración (setup.ps1, setup.sh)
- ✅ Script de verificación de variables de entorno
- ✅ Documentación completa (README.md, SETUP.md, QUICK_START.md)
- ✅ Scripts SQL para inicialización de base de datos

### 🏗️ Infraestructura
- ✅ NestJS con TypeScript
- ✅ PostgreSQL con TypeORM
- ✅ Sistema modular y escalable
- ✅ Validación de datos
- ✅ Manejo de errores
- ✅ Logging estructurado

### 📝 Notas
- Sistema en modo demo por defecto
- Integración con broker real requiere implementación adicional
- Integración con IA requiere configuración de API key

