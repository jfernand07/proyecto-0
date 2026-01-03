# 🚀 Inicio Rápido

Guía rápida para poner en marcha el sistema en 5 minutos.

## 1️⃣ Instalar Dependencias

```bash
npm install
```

## 2️⃣ Configurar Base de Datos

Crea la base de datos PostgreSQL:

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

## 3️⃣ Configurar Variables de Entorno

El archivo `.env` ya está creado. Solo necesitas ajustar las credenciales de PostgreSQL si son diferentes a las por defecto:

```env
DB_PASSWORD=tu_contraseña_aqui
```

## 4️⃣ Iniciar la Aplicación

```bash
npm run start:dev
```

La aplicación estará disponible en: **http://localhost:3000**

## 5️⃣ Verificar que Funciona

```bash
# En otra terminal
curl http://localhost:3000
```

O abre en tu navegador: http://localhost:3000

## ✅ ¡Listo!

El sistema está funcionando. Las tablas se crearán automáticamente la primera vez que se inicie.

### Próximos Pasos

1. **Configurar el sistema** (ver [SETUP.md](./SETUP.md))
2. **Importar datos históricos** (requerido para análisis)
3. **Ejecutar backtest** para validar la estrategia
4. **Usar el análisis** para obtener decisiones

### Comandos Útiles

```bash
# Verificar configuración
npm run check-env

# Compilar
npm run build

# Ejecutar tests
npm run test

# Modo producción
npm run start:prod
```

### Documentación Completa

- [SETUP.md](./SETUP.md) - Guía detallada de configuración
- [README.md](./README.md) - Documentación completa del proyecto

