import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistoricalData } from '../../entities/historical-data.entity';
import { TechnicalIndicator } from '../../entities/technical-indicator.entity';
import { Timeframe } from '../../entities/market-config.entity';
import {
  EMA,
  RSI,
  ADX,
  ATR,
} from 'technicalindicators';

@Injectable()
export class IndicatorsService {
  constructor(
    @InjectRepository(TechnicalIndicator)
    private indicatorRepository: Repository<TechnicalIndicator>,
  ) {}

  // HU-1.2: Calcular indicadores técnicos
  async calculateIndicators(
    pair: string,
    timeframe: Timeframe,
    historicalData: HistoricalData[],
  ): Promise<TechnicalIndicator[]> {
    if (historicalData.length < 200) {
      throw new Error('Se necesitan al menos 200 velas para calcular todos los indicadores');
    }

    const closes = historicalData.map((d) => Number(d.close));
    const highs = historicalData.map((d) => Number(d.high));
    const lows = historicalData.map((d) => Number(d.low));

    // Calculate EMA 50
    const ema50Input = {
      values: closes,
      period: 50,
    };
    const ema50Values = EMA.calculate(ema50Input);

    // Calculate EMA 200
    const ema200Input = {
      values: closes,
      period: 200,
    };
    const ema200Values = EMA.calculate(ema200Input);

    // Calculate RSI 14
    const rsiInput = {
      values: closes,
      period: 14,
    };
    const rsiValues = RSI.calculate(rsiInput);

    // Calculate ADX 14
    const adxInput = {
      high: highs,
      low: lows,
      close: closes,
      period: 14,
    };
    const adxValues = ADX.calculate(adxInput);

    // Calculate ATR 14
    const atrInput = {
      high: highs,
      low: lows,
      close: closes,
      period: 14,
    };
    const atrValues = ATR.calculate(atrInput);

    // Combine all indicators
    const indicators: TechnicalIndicator[] = [];
    const startIndex = 200; // Start from index where we have all indicators

    for (let i = startIndex; i < historicalData.length; i++) {
      const dataPoint = historicalData[i];
      const relativeIndex = i - startIndex;

      const indicator = new TechnicalIndicator();
      indicator.pair = pair;
      indicator.timeframe = timeframe;
      indicator.timestamp = dataPoint.timestamp;
      indicator.ema50 = ema50Values[relativeIndex] ?? null;
      indicator.ema200 = ema200Values[relativeIndex] ?? null;
      indicator.rsi14 = rsiValues[relativeIndex] ?? null;
      indicator.adx14 = adxValues[relativeIndex] ? adxValues[relativeIndex].adx : null;
      indicator.atr14 = atrValues[relativeIndex] ?? null;

      indicators.push(indicator);
    }

    return await this.indicatorRepository.save(indicators);
  }

  async getIndicators(
    pair: string,
    timeframe: Timeframe,
    limit?: number,
  ): Promise<TechnicalIndicator[]> {
    const query = this.indicatorRepository.find({
      where: { pair, timeframe },
      order: { timestamp: 'DESC' },
    });

    if (limit) {
      return (await query).slice(0, limit).reverse();
    }

    return (await query).reverse();
  }

  async getLatestIndicator(
    pair: string,
    timeframe: Timeframe,
  ): Promise<TechnicalIndicator | null> {
    return await this.indicatorRepository.findOne({
      where: { pair, timeframe },
      order: { timestamp: 'DESC' },
    });
  }
}

