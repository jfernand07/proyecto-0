-- ============================================
-- Script de inicialización de la base de datos
-- Sistema de Trading Automatizado
-- ============================================

-- Crear la base de datos si no existe
-- Nota: Este comando debe ejecutarse como superusuario o crear la BD manualmente
-- CREATE DATABASE trading_system;

-- Conectarse a la base de datos trading_system
-- \c trading_system;

-- Crear extensión para UUIDs (si no existe)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Las tablas se crearán automáticamente por TypeORM cuando la aplicación se inicie
-- con synchronize: true en modo desarrollo

-- Verificar que las tablas se han creado:
-- \dt

-- Ver estructura de una tabla:
-- \d market_config
-- \d risk_management
-- \d historical_data
-- \d technical_indicators
-- \d setups
-- \d backtest_results
-- \d decisions
-- \d alerts
-- \d trades

