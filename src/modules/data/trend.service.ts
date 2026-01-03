import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TechnicalIndicator } from '../../entities/technical-indicator.entity';
import { Setup, TrendDirection, SetupStatus } from '../../entities/setup.entity';
import { Timeframe } from '../../entities/market-config.entity';

@Injectable()
export class TrendService {
  constructor(
    @InjectRepository(Setup)
    private setupRepository: Repository<Setup>,
  ) {}

  // HU-1.3: Detectar tendencia D1
  detectTrend(ema50: number, ema200: number): TrendDirection {
    if (!ema50 || !ema200) {
      return TrendDirection.NEUTRAL;
    }

    if (ema50 > ema200) {
      return TrendDirection.BULLISH;
    } else if (ema50 < ema200) {
      return TrendDirection.BEARISH;
    }

    return TrendDirection.NEUTRAL;
  }

  async analyzeTrend(
    pair: string,
    indicators: TechnicalIndicator[],
  ): Promise<TrendDirection[]> {
    return indicators.map((ind) => this.detectTrend(Number(ind.ema50), Number(ind.ema200)));
  }

  // HU-1.4: Detectar setup H4
  async detectSetup(
    pair: string,
    timeframe: Timeframe,
    currentIndicator: TechnicalIndicator,
    currentPrice: number,
    previousIndicator?: TechnicalIndicator,
  ): Promise<Setup> {
    const ema50 = Number(currentIndicator.ema50);
    const ema200 = Number(currentIndicator.ema200);
    const rsi = Number(currentIndicator.rsi14);
    const adx = Number(currentIndicator.adx14);

    // Detect trend
    const trend = this.detectTrend(ema50, ema200);

    // Check if pullback to EMA50
    const isPullbackToEMA50 = this.isPullbackToEMA(currentPrice, ema50, trend);

    // Validate RSI range (40-60)
    const rsiInRange = rsi >= 40 && rsi <= 60;

    // Validate ADX > 20
    const adxValid = adx > 20;

    // Determine setup status
    let status = SetupStatus.INVALID;
    if (isPullbackToEMA50 && rsiInRange && adxValid && trend !== TrendDirection.NEUTRAL) {
      status = SetupStatus.VALID;
    }

    const setup = this.setupRepository.create({
      pair,
      timeframe,
      timestamp: currentIndicator.timestamp,
      trendDirection: trend,
      status,
      isPullbackToEMA50,
      rsi,
      adx,
      metadata: {
        ema50,
        ema200,
        atr: Number(currentIndicator.atr14),
      },
    });

    return await this.setupRepository.save(setup);
  }

  private isPullbackToEMA(
    price: number,
    ema50: number,
    trend: TrendDirection,
  ): boolean {
    if (!ema50) return false;

    const tolerance = 0.001; // 0.1% tolerance
    const diff = Math.abs(price - ema50) / ema50;

    if (trend === TrendDirection.BULLISH) {
      // Price should be near or slightly below EMA50
      return price <= ema50 * (1 + tolerance) && diff < 0.005; // 0.5% max distance
    } else if (trend === TrendDirection.BEARISH) {
      // Price should be near or slightly above EMA50
      return price >= ema50 * (1 - tolerance) && diff < 0.005;
    }

    return false;
  }

  async getLatestSetup(
    pair: string,
    timeframe: Timeframe,
  ): Promise<Setup | null> {
    return await this.setupRepository.findOne({
      where: { pair, timeframe },
      order: { timestamp: 'DESC' },
    });
  }

  async getSetups(
    pair: string,
    timeframe: Timeframe,
    status?: SetupStatus,
    limit?: number,
  ): Promise<Setup[]> {
    const where: any = { pair, timeframe };
    if (status) {
      where.status = status;
    }

    const query = this.setupRepository.find({
      where,
      order: { timestamp: 'DESC' },
    });

    if (limit) {
      return (await query).slice(0, limit).reverse();
    }

    return (await query).reverse();
  }
}

