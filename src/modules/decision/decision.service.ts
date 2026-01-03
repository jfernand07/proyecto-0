import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Decision, DecisionType, TradeDirection } from '../../entities/decision.entity';
import { AlertChannel } from '../../entities/alert.entity';
import { TechnicalIndicator } from '../../entities/technical-indicator.entity';
import { Setup, TrendDirection } from '../../entities/setup.entity';
import { Timeframe } from '../../entities/market-config.entity';
import { NewsEvent, NewsImpact, NewsSentiment } from '../../entities/news-event.entity';

export interface ProbabilityFactors {
  trendAlignment: number; // 0-100
  setupQuality: number; // 0-100
  momentum: number; // 0-100
  volatility: number; // 0-100
  session: number; // 0-100
  news: number; // 0-100
}

export interface DecisionResult {
  decision: Decision;
  probability: number;
  decisionType: DecisionType;
  reasons: string[];
}

@Injectable()
export class DecisionService {
  constructor(
    @InjectRepository(Decision)
    private decisionRepository: Repository<Decision>,
  ) {}

  // HU-2.1: Definir factores de probabilidad
  calculateProbabilityFactors(
    d1Indicator: TechnicalIndicator,
    h4Indicator: TechnicalIndicator,
    setup: Setup,
    currentPrice: number,
    recentNews?: NewsEvent[],
  ): ProbabilityFactors {
    const factors: ProbabilityFactors = {
      trendAlignment: this.calculateTrendAlignment(d1Indicator, setup),
      setupQuality: this.calculateSetupQuality(setup, h4Indicator),
      momentum: this.calculateMomentum(h4Indicator, setup.trendDirection),
      volatility: this.calculateVolatility(h4Indicator),
      session: this.calculateSessionFactor(new Date()),
      news: this.calculateNewsFactor(recentNews || [], setup.trendDirection),
    };

    return factors;
  }

  private calculateTrendAlignment(
    d1Indicator: TechnicalIndicator,
    setup: Setup,
  ): number {
    // Si la tendencia D1 coincide con el setup H4, mayor probabilidad
    if (!d1Indicator.ema50 || !d1Indicator.ema200) {
      return 0;
    }
    const d1Trend = d1Indicator.ema50 > d1Indicator.ema200 
      ? TrendDirection.BULLISH 
      : TrendDirection.BEARISH;

    if (d1Trend === setup.trendDirection) {
      return 100;
    } else if (setup.trendDirection === TrendDirection.NEUTRAL) {
      return 0;
    } else {
      return 30; // Tendencia contraria
    }
  }

  private calculateSetupQuality(
    setup: Setup,
    h4Indicator: TechnicalIndicator,
  ): number {
    let score = 0;

    // Pullback a EMA50: 40 puntos
    if (setup.isPullbackToEMA50) {
      score += 40;
    }

    // RSI en rango 40-60: 30 puntos
    const rsi = Number(setup.rsi);
    if (rsi >= 40 && rsi <= 60) {
      score += 30;
    } else if (rsi >= 35 && rsi <= 65) {
      score += 15;
    }

    // ADX > 20: 30 puntos
    const adx = Number(setup.adx);
    if (adx > 25) {
      score += 30;
    } else if (adx > 20) {
      score += 20;
    }

    return Math.min(100, score);
  }

  private calculateMomentum(
    h4Indicator: TechnicalIndicator,
    trendDirection: TrendDirection,
  ): number {
    const rsi = Number(h4Indicator.rsi14);
    if (!rsi) return 50;

    // Para tendencia alcista, RSI en 40-60 es bueno (no sobrecomprado)
    // Para tendencia bajista, RSI en 40-60 es bueno (no sobrevendido)
    if (rsi >= 40 && rsi <= 60) {
      return 80;
    } else if (rsi >= 35 && rsi <= 65) {
      return 60;
    } else if (rsi >= 30 && rsi <= 70) {
      return 40;
    }

    return 20;
  }

  private calculateVolatility(h4Indicator: TechnicalIndicator): number {
    const adx = Number(h4Indicator.adx14);
    if (!adx) return 50;

    // ADX > 25 indica buena volatilidad/direccionalidad
    if (adx > 30) {
      return 100;
    } else if (adx > 25) {
      return 80;
    } else if (adx > 20) {
      return 60;
    }

    return 30;
  }

  private calculateSessionFactor(timestamp: Date): number {
    const hour = timestamp.getUTCHours();

    // Sesiones de trading (UTC)
    // Londres: 8-16 (mejor liquidez)
    // Nueva York: 13-21
    // Overlap Londres-NY: 13-16 (mejor)
    // Asia: 0-8 (menor liquidez)

    if (hour >= 13 && hour < 16) {
      return 100; // Overlap Londres-NY
    } else if (hour >= 8 && hour < 16) {
      return 80; // Sesión Londres
    } else if (hour >= 13 && hour < 21) {
      return 80; // Sesión NY
    } else if (hour >= 0 && hour < 8) {
      return 50; // Sesión Asia
    }

    return 60; // Fuera de horarios principales
  }

  // Calcular factor de noticias
  private calculateNewsFactor(
    recentNews: NewsEvent[],
    trendDirection: TrendDirection,
  ): number {
    if (!recentNews || recentNews.length === 0) {
      return 50; // Neutral si no hay noticias
    }

    let score = 50; // Base neutral
    let highImpactCount = 0;
    let bullishCount = 0;
    let bearishCount = 0;

    // Analizar noticias recientes (últimas 24 horas tienen más peso)
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    for (const news of recentNews) {
      const hoursAgo = (now.getTime() - news.publishedAt.getTime()) / (1000 * 60 * 60);
      const timeWeight = hoursAgo < 6 ? 1.0 : hoursAgo < 24 ? 0.7 : 0.3;

      // Contar impacto alto
      if (news.impact === NewsImpact.HIGH) {
        highImpactCount += timeWeight;
        score += 15 * timeWeight;
      } else if (news.impact === NewsImpact.MEDIUM) {
        score += 8 * timeWeight;
      }

      // Contar sentimiento
      if (news.sentiment === NewsSentiment.BULLISH) {
        bullishCount += timeWeight;
      } else if (news.sentiment === NewsSentiment.BEARISH) {
        bearishCount += timeWeight;
      }
    }

    // Ajustar según sentimiento y tendencia
    if (trendDirection === TrendDirection.BULLISH) {
      if (bullishCount > bearishCount) {
        score += 20; // Noticias alcistas favorecen tendencia alcista
      } else if (bearishCount > bullishCount) {
        score -= 15; // Noticias bajistas en contra de tendencia alcista
      }
    } else if (trendDirection === TrendDirection.BEARISH) {
      if (bearishCount > bullishCount) {
        score += 20; // Noticias bajistas favorecen tendencia bajista
      } else if (bullishCount > bearishCount) {
        score -= 15; // Noticias alcistas en contra de tendencia bajista
      }
    }

    // Penalizar si hay muchas noticias de alto impacto (mayor incertidumbre)
    if (highImpactCount > 3) {
      score -= 10; // Demasiadas noticias importantes pueden indicar volatilidad
    }

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  // HU-2.2: Calcular probabilidad final
  calculateFinalProbability(factors: ProbabilityFactors): number {
    // Pesos para cada factor (ajustados para incluir noticias)
    const weights = {
      trendAlignment: 0.25, // 25% (reducido de 30%)
      setupQuality: 0.22,   // 22% (reducido de 25%)
      momentum: 0.18,       // 18% (reducido de 20%)
      volatility: 0.13,     // 13% (reducido de 15%)
      session: 0.10,        // 10%
      news: 0.12,           // 12% (nuevo)
    };

    const probability =
      factors.trendAlignment * weights.trendAlignment +
      factors.setupQuality * weights.setupQuality +
      factors.momentum * weights.momentum +
      factors.volatility * weights.volatility +
      factors.session * weights.session +
      factors.news * weights.news;

    // Asegurar que esté entre 0 y 100
    return Math.max(0, Math.min(100, Math.round(probability * 100) / 100));
  }

  // HU-2.3: Clasificar decisiones
  classifyDecision(probability: number): DecisionType {
    if (probability >= 58) {
      return DecisionType.EXECUTE;
    } else if (probability >= 55) {
      return DecisionType.ALERT;
    } else {
      return DecisionType.IGNORE;
    }
  }

  generateReasons(
    factors: ProbabilityFactors,
    probability: number,
    decisionType: DecisionType,
    setup: Setup,
    recentNews?: NewsEvent[],
  ): string[] {
    const reasons: string[] = [];

    if (factors.trendAlignment >= 80) {
      reasons.push('Tendencia D1 alineada con setup H4');
    } else if (factors.trendAlignment < 50) {
      reasons.push('Tendencia D1 no alineada con setup H4');
    }

    if (factors.setupQuality >= 80) {
      reasons.push('Setup de alta calidad (pullback EMA50, RSI en rango, ADX fuerte)');
    } else if (factors.setupQuality < 50) {
      reasons.push('Setup de calidad media');
    }

    if (factors.momentum >= 70) {
      reasons.push('Momentum favorable');
    }

    if (factors.volatility >= 70) {
      reasons.push('Volatilidad/direccionalidad adecuada');
    }

    if (factors.session >= 80) {
      reasons.push('Sesión de alta liquidez');
    }

    // Razones relacionadas con noticias
    if (recentNews && recentNews.length > 0) {
      const highImpactNews = recentNews.filter((n) => n.impact === NewsImpact.HIGH);
      if (highImpactNews.length > 0) {
        reasons.push(`${highImpactNews.length} noticia(s) de alto impacto en las últimas 24h`);
      }

      if (factors.news >= 70) {
        reasons.push('Noticias favorables para la dirección del trade');
      } else if (factors.news < 40) {
        reasons.push('Noticias desfavorables o contradictorias');
      }
    } else {
      reasons.push('Sin noticias recientes relevantes');
    }

    reasons.push(`Probabilidad calculada: ${probability.toFixed(2)}%`);
    reasons.push(`Decisión: ${decisionType}`);

    return reasons;
  }

  async createDecision(
    pair: string,
    timeframe: Timeframe,
    probability: number,
    decisionType: DecisionType,
    direction: TradeDirection,
    factors: ProbabilityFactors,
    reasons: string[],
    entryPrice?: number,
    stopLoss?: number,
    takeProfit?: number,
  ): Promise<Decision> {
    const decision = new Decision();
    decision.pair = pair;
    decision.timeframe = timeframe;
    decision.timestamp = new Date();
    decision.probability = probability;
    decision.decisionType = decisionType;
    decision.direction = direction;
    decision.factors = factors;
    decision.reasons = reasons;
    decision.entryPrice = entryPrice ?? null;
    decision.stopLoss = stopLoss ?? null;
    decision.takeProfit = takeProfit ?? null;

    return await this.decisionRepository.save(decision);
  }

  async evaluateSetup(
    pair: string,
    d1Indicator: TechnicalIndicator,
    h4Indicator: TechnicalIndicator,
    setup: Setup,
    currentPrice: number,
    atr?: number,
    minRiskReward: number = 1.5,
    recentNews?: NewsEvent[],
  ): Promise<DecisionResult> {
    // Calcular factores (incluyendo noticias)
    const factors = this.calculateProbabilityFactors(d1Indicator, h4Indicator, setup, currentPrice, recentNews);

    // Calcular probabilidad final
    const probability = this.calculateFinalProbability(factors);

    // Clasificar decisión
    const decisionType = this.classifyDecision(probability);

    // Generar razones (incluyendo información de noticias)
    const reasons = this.generateReasons(factors, probability, decisionType, setup, recentNews);

    // Calcular SL/TP si se proporciona ATR
    let entryPrice = currentPrice;
    let stopLoss: number | undefined;
    let takeProfit: number | undefined;

    if (atr && decisionType !== DecisionType.IGNORE) {
      const direction = setup.trendDirection === TrendDirection.BULLISH 
        ? TradeDirection.BUY 
        : TradeDirection.SELL;
      
      stopLoss = this.calculateStopLoss(currentPrice, atr, direction);
      takeProfit = this.calculateTakeProfit(currentPrice, stopLoss, direction, minRiskReward);
    }

    const direction = setup.trendDirection === TrendDirection.BULLISH 
      ? TradeDirection.BUY 
      : TradeDirection.SELL;

    // Crear y guardar decisión
    const decision = await this.createDecision(
      pair,
      Timeframe.H4,
      probability,
      decisionType,
      direction,
      factors,
      reasons,
      entryPrice,
      stopLoss,
      takeProfit,
    );

    return {
      decision,
      probability,
      decisionType,
      reasons,
    };
  }

  private calculateStopLoss(
    entryPrice: number,
    atr: number,
    direction: TradeDirection,
  ): number {
    const atrMultiplier = 1.5;
    const slDistance = atr * atrMultiplier;

    if (direction === TradeDirection.BUY) {
      return entryPrice - slDistance;
    } else {
      return entryPrice + slDistance;
    }
  }

  private calculateTakeProfit(
    entryPrice: number,
    stopLoss: number,
    direction: TradeDirection,
    minRiskReward: number,
  ): number {
    const risk = Math.abs(entryPrice - stopLoss);
    const reward = risk * minRiskReward;

    if (direction === TradeDirection.BUY) {
      return entryPrice + reward;
    } else {
      return entryPrice - reward;
    }
  }

  async getLatestDecision(pair: string): Promise<Decision | null> {
    return await this.decisionRepository.findOne({
      where: { pair },
      order: { timestamp: 'DESC' },
    });
  }

  async getDecisions(
    pair?: string,
    decisionType?: DecisionType,
    limit?: number,
  ): Promise<Decision[]> {
    const where: any = {};
    if (pair) {
      where.pair = pair;
    }
    if (decisionType) {
      where.decisionType = decisionType;
    }

    const query = this.decisionRepository.find({
      where,
      order: { timestamp: 'DESC' },
    });

    if (limit) {
      return (await query).slice(0, limit);
    }

    return await query;
  }
}

