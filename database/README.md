# Base de Datos - Trading System

## Inicialización

### Opción 1: Automática (Desarrollo)
TypeORM creará automáticamente las tablas cuando la aplicación se inicie con `synchronize: true` (modo desarrollo).

Simplemente asegúrate de que:
1. PostgreSQL esté instalado y corriendo
2. La base de datos `trading_system` exista
3. Las credenciales en `.env` sean correctas

### Opción 2: Manual
Si prefieres crear la base de datos manualmente:

```bash
# Conectar a PostgreSQL
psql -U postgres

# Crear la base de datos
CREATE DATABASE trading_system;

# Salir de psql
\q
```

## Crear Base de Datos

### Windows (PowerShell)
```powershell
# Conectar a PostgreSQL
psql -U postgres

# Dentro de psql
CREATE DATABASE trading_system;
\q
```

### Linux/Mac
```bash
sudo -u postgres psql
CREATE DATABASE trading_system;
\q
```

## Verificar Conexión

```bash
psql -U postgres -d trading_system
```

## Estructura de Tablas

Las siguientes tablas se crean automáticamente:

- `market_config` - Configuración de mercado
- `risk_management` - Gestión de riesgo
- `historical_data` - Datos históricos OHLCV
- `technical_indicators` - Indicadores técnicos calculados
- `setups` - Setups detectados
- `backtest_results` - Resultados de backtest
- `decisions` - Decisiones del sistema
- `alerts` - Alertas generadas
- `trades` - Trades ejecutados

## Backup y Restore

### Backup
```bash
pg_dump -U postgres trading_system > backup.sql
```

### Restore
```bash
psql -U postgres trading_system < backup.sql
```

