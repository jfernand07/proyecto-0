# 📰 Módulo de Noticias y Análisis de Mercado

Este módulo integra el análisis de noticias económicas y eventos del mercado en el sistema de trading automatizado.

## 🎯 Funcionalidades

### ✅ Implementado

1. **Integración con NewsAPI**
   - Obtención automática de noticias económicas relevantes para Forex
   - Filtrado y categorización de noticias
   - Análisis de sentimiento (Bullish/Bearish/Neutral)
   - Clasificación de impacto (High/Medium/Low)

2. **Almacenamiento de Noticias**
   - Base de datos para almacenar noticias históricas
   - Eliminación de duplicados
   - Cálculo de relevancia para cada par de divisas

3. **Integración con Decision Engine**
   - Factor de "Noticias" en el cálculo de probabilidad (12% del peso total)
   - Ajuste de decisiones basado en eventos económicos
   - Consideración del sentimiento de noticias vs. tendencia técnica

4. **Endpoints API**
   - `GET /news/forex` - Obtener noticias Forex
   - `GET /news/relevant/:pair` - Noticias relevantes para un par específico
   - `GET /news/recent` - Noticias recientes
   - `POST /news` - Crear noticia manualmente
   - `POST /news/:id/process` - Marcar noticia como procesada

## 🔧 Configuración

### 1. Obtener API Key de NewsAPI

1. Visita [https://newsapi.org/](https://newsapi.org/)
2. Regístrate para obtener una API key gratuita
3. Plan gratuito: 100 requests/día
4. Plan de pago: hasta 250,000 requests/mes

### 2. Configurar Variable de Entorno

Agrega tu API key al archivo `.env`:

```env
NEWS_API_KEY=tu_api_key_aqui
```

### 3. Habilitar Noticias en la Configuración

Al crear la configuración de mercado, asegúrate de que `considerNews` esté en `true`:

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

## 📊 Cómo Funciona

### 1. Obtención de Noticias

El sistema busca noticias relacionadas con:
- Forex y divisas (EUR/USD, GBP/USD, etc.)
- Bancos centrales (Fed, ECB, BOE, BOJ)
- Indicadores económicos (inflación, tasas de interés, GDP, empleo)
- Análisis de mercado

### 2. Categorización

Las noticias se categorizan automáticamente:
- **CENTRAL_BANK**: Decisiones de bancos centrales, tasas de interés
- **ECONOMIC_INDICATOR**: GDP, inflación, empleo, PMI, etc.
- **BREAKING**: Noticias urgentes/breaking
- **MARKET_ANALYSIS**: Análisis, pronósticos, outlook
- **OTHER**: Otras noticias

### 3. Análisis de Impacto

El sistema estima el impacto:
- **HIGH**: Decisiones de tasas de interés, NFP, noticias breaking
- **MEDIUM**: GDP, inflación, indicadores económicos importantes
- **LOW**: Análisis, pronósticos, comentarios

### 4. Análisis de Sentimiento

Análisis básico de sentimiento basado en palabras clave:
- **BULLISH**: Palabras como "rise", "increase", "growth", "strong"
- **BEARISH**: Palabras como "fall", "drop", "decline", "weak"
- **NEUTRAL**: Sin sesgo claro

### 5. Cálculo de Relevancia

Cada noticia recibe un score de relevancia (0-100) basado en:
- Impacto de la noticia
- Categoría
- Coincidencia con el par de divisas analizado
- Recencia (más reciente = más relevante)

### 6. Integración en Decision Engine

El factor de noticias se calcula considerando:
- Número de noticias de alto impacto
- Sentimiento de las noticias vs. dirección de la tendencia técnica
- Recencia de las noticias (últimas 6 horas tienen más peso)
- Penalización por exceso de noticias importantes (mayor incertidumbre)

**Peso en la probabilidad final: 12%**

## 📝 Uso

### Obtener Noticias Forex

```bash
# Obtener noticias generales de Forex
curl http://localhost:3000/news/forex

# Obtener noticias para un par específico
curl "http://localhost:3000/news/forex?pair=EUR/USD&hours=24"

# Obtener noticias relevantes para un par
curl http://localhost:3000/news/relevant/EUR/USD?minImpact=MEDIUM

# Obtener noticias recientes
curl "http://localhost:3000/news/recent?hours=12&pair=EUR/USD"
```

### Crear Noticia Manualmente

```bash
curl -X POST http://localhost:3000/news \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Fed anuncia aumento de tasas",
    "description": "La Reserva Federal anunció un aumento de 0.25% en las tasas de interés",
    "url": "https://example.com/news",
    "source": "Reuters",
    "category": "CENTRAL_BANK",
    "impact": "HIGH",
    "sentiment": "BEARISH",
    "pair": "USD/EUR",
    "publishedAt": "2024-01-02T10:00:00Z"
  }'
```

## 🔍 Flujo de Análisis con Noticias

1. **Análisis de Mercado** (`GET /analysis/:pair`)
   - Si `considerNews: true` en la configuración:
     - Obtiene noticias recientes (últimas 24 horas)
     - Calcula el factor de noticias
     - Integra en el cálculo de probabilidad
   - Genera razones incluyendo información de noticias

2. **Resultado del Análisis**
   - Incluye factor de noticias en los factores de probabilidad
   - Razones mencionan noticias de alto impacto si las hay
   - Decisiones ajustadas según el sentimiento de noticias

## 📈 Ejemplo de Respuesta

```json
{
  "pair": "EUR/USD",
  "timestamp": "2024-01-02T12:00:00Z",
  "decision": {
    "probability": 62.5,
    "decisionType": "EXECUTE",
    "direction": "BUY",
    "reasons": [
      "Tendencia D1 alineada con setup H4",
      "Setup de alta calidad",
      "Momentum favorable",
      "2 noticia(s) de alto impacto en las últimas 24h",
      "Noticias favorables para la dirección del trade",
      "Probabilidad calculada: 62.50%",
      "Decisión: EXECUTE"
    ]
  },
  "factors": {
    "trendAlignment": 100,
    "setupQuality": 90,
    "momentum": 80,
    "volatility": 85,
    "session": 100,
    "news": 75
  }
}
```

## 🚨 Limitaciones y Consideraciones

1. **API Gratuita de NewsAPI**
   - Límite de 100 requests/día
   - Considera usar un plan de pago para producción

2. **Análisis de Sentimiento Básico**
   - Actualmente usa análisis simple basado en palabras clave
   - Para mejor precisión, considera integrar servicios de NLP o IA

3. **Fuentes de Noticias**
   - Por defecto usa NewsAPI
   - Puedes extender para incluir otras fuentes (ForexFactory, Investing.com, etc.)

4. **Dependencia de Internet**
   - Requiere conexión a Internet para obtener noticias
   - El sistema funciona sin noticias si la API no está disponible

## 🔮 Mejoras Futuras

- [ ] Integración con ForexFactory para calendario económico
- [ ] Análisis de sentimiento más avanzado (NLP/IA)
- [ ] Scraping de sitios web adicionales
- [ ] Cache de noticias para reducir llamadas a la API
- [ ] Alertas cuando hay noticias de alto impacto
- [ ] Integración con calendario económico en tiempo real

## 📚 Referencias

- [NewsAPI Documentation](https://newsapi.org/docs)
- [Forex Economic Calendar](https://www.forexfactory.com/calendar)
- [Investing.com Economic Calendar](https://www.investing.com/economic-calendar/)


