import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistoricalData } from '../../entities/historical-data.entity';
import { TechnicalIndicator } from '../../entities/technical-indicator.entity';
import { Setup, TrendDirection } from '../../entities/setup.entity';
import { BacktestResult, TradeDirection, TradeResult } from '../../entities/backtest-result.entity';
import { Timeframe } from '../../entities/market-config.entity';

export interface BacktestMetrics {
  totalTrades: number;
  winningTrades: number;
  losingTrades: number;
  winRate: number;
  totalPips: number;
  averageWin: number;
  averageLoss: number;
  profitFactor: number;
  maxDrawdown: number;
  averageRiskReward: number;
}

@Injectable()
export class BacktestService {
  constructor(
    @InjectRepository(BacktestResult)
    private backtestResultRepository: Repository<BacktestResult>,
  ) {}

  // HU-1.5: Simular trades (backtest)
  async runBacktest(
    pair: string,
    h4Data: HistoricalData[],
    h4Indicators: TechnicalIndicator[],
    d1Indicators: TechnicalIndicator[],
    setups: Setup[],
    riskPercent: number = 2,
    minRiskReward: number = 1.5,
  ): Promise<{ results: BacktestResult[]; metrics: BacktestMetrics }> {
    const validSetups = setups.filter((s) => s.status === 'VALID');
    const trades: BacktestResult[] = [];

    // Create a map for quick lookup
    const indicatorMap = new Map<string, TechnicalIndicator>();
    h4Indicators.forEach((ind) => {
      const key = ind.timestamp.toISOString();
      indicatorMap.set(key, ind);
    });

    const dataMap = new Map<string, HistoricalData>();
    h4Data.forEach((data) => {
      const key = data.timestamp.toISOString();
      dataMap.set(key, data);
    });

    // Process each valid setup
    for (const setup of validSetups) {
      const setupTime = setup.timestamp;
      const indicator = indicatorMap.get(setupTime.toISOString());
      const dataPoint = dataMap.get(setupTime.toISOString());

      if (!indicator || !dataPoint) continue;

      const atr = Number(indicator.atr14);
      if (!atr || atr === 0) continue;

      // Determine trade direction based on trend
      const direction =
        setup.trendDirection === TrendDirection.BULLISH
          ? TradeDirection.BUY
          : TradeDirection.SELL;

      const entryPrice = Number(dataPoint.close);
      const stopLoss = this.calculateStopLoss(entryPrice, atr, direction);
      const takeProfit = this.calculateTakeProfit(
        entryPrice,
        stopLoss,
        direction,
        minRiskReward,
      );

      // Simulate trade execution
      const trade = await this.simulateTrade(
        pair,
        setupTime,
        direction,
        entryPrice,
        stopLoss,
        takeProfit,
        h4Data,
        indicatorMap,
      );

      trades.push(trade);
    }

    // Calculate metrics
    const metrics = this.calculateMetrics(trades);

    // Save results
    const savedTrades = await this.backtestResultRepository.save(trades);

    return { results: savedTrades, metrics };
  }

  private calculateStopLoss(
    entryPrice: number,
    atr: number,
    direction: TradeDirection,
  ): number {
    const atrMultiplier = 1.5; // Use 1.5x ATR for stop loss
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

  private async simulateTrade(
    pair: string,
    entryTime: Date,
    direction: TradeDirection,
    entryPrice: number,
    stopLoss: number,
    takeProfit: number,
    historicalData: HistoricalData[],
    indicatorMap: Map<string, TechnicalIndicator>,
  ): Promise<BacktestResult> {
    // Find entry index
    const entryIndex = historicalData.findIndex(
      (d) => d.timestamp.getTime() === entryTime.getTime(),
    );

    if (entryIndex === -1 || entryIndex >= historicalData.length - 1) {
      // Cannot simulate
      const trade = new BacktestResult();
      trade.pair = pair;
      trade.entryTime = entryTime;
      trade.direction = direction;
      trade.entryPrice = entryPrice;
      trade.stopLoss = stopLoss;
      trade.takeProfit = takeProfit;
      trade.result = null;
      return trade;
    }

    // Simulate forward
    for (let i = entryIndex + 1; i < historicalData.length; i++) {
      const candle = historicalData[i];
      const high = Number(candle.high);
      const low = Number(candle.low);

      if (direction === TradeDirection.BUY) {
        // Check if stop loss hit
        if (low <= stopLoss) {
          const trade = new BacktestResult();
          trade.pair = pair;
          trade.entryTime = entryTime;
          trade.direction = direction;
          trade.entryPrice = entryPrice;
          trade.stopLoss = stopLoss;
          trade.takeProfit = takeProfit;
          trade.exitTime = candle.timestamp;
          trade.exitPrice = stopLoss;
          trade.result = TradeResult.LOSS;
          trade.pips = this.calculatePips(pair, entryPrice, stopLoss, direction);
          trade.riskRewardRatio = this.calculateRiskReward(entryPrice, stopLoss, takeProfit, direction);
          return trade;
        }
        // Check if take profit hit
        if (high >= takeProfit) {
          const trade = new BacktestResult();
          trade.pair = pair;
          trade.entryTime = entryTime;
          trade.direction = direction;
          trade.entryPrice = entryPrice;
          trade.stopLoss = stopLoss;
          trade.takeProfit = takeProfit;
          trade.exitTime = candle.timestamp;
          trade.exitPrice = takeProfit;
          trade.result = TradeResult.WIN;
          trade.pips = this.calculatePips(pair, entryPrice, takeProfit, direction);
          trade.riskRewardRatio = this.calculateRiskReward(entryPrice, stopLoss, takeProfit, direction);
          return trade;
        }
      } else {
        // SELL direction
        // Check if stop loss hit
        if (high >= stopLoss) {
          const trade = new BacktestResult();
          trade.pair = pair;
          trade.entryTime = entryTime;
          trade.direction = direction;
          trade.entryPrice = entryPrice;
          trade.stopLoss = stopLoss;
          trade.takeProfit = takeProfit;
          trade.exitTime = candle.timestamp;
          trade.exitPrice = stopLoss;
          trade.result = TradeResult.LOSS;
          trade.pips = this.calculatePips(pair, entryPrice, stopLoss, direction);
          trade.riskRewardRatio = this.calculateRiskReward(entryPrice, stopLoss, takeProfit, direction);
          return trade;
        }
        // Check if take profit hit
        if (low <= takeProfit) {
          const trade = new BacktestResult();
          trade.pair = pair;
          trade.entryTime = entryTime;
          trade.direction = direction;
          trade.entryPrice = entryPrice;
          trade.stopLoss = stopLoss;
          trade.takeProfit = takeProfit;
          trade.exitTime = candle.timestamp;
          trade.exitPrice = takeProfit;
          trade.result = TradeResult.WIN;
          trade.pips = this.calculatePips(pair, entryPrice, takeProfit, direction);
          trade.riskRewardRatio = this.calculateRiskReward(entryPrice, stopLoss, takeProfit, direction);
          return trade;
        }
      }
    }

    // Trade still open (end of data)
    const trade = new BacktestResult();
    trade.pair = pair;
    trade.entryTime = entryTime;
    trade.direction = direction;
    trade.entryPrice = entryPrice;
    trade.stopLoss = stopLoss;
    trade.takeProfit = takeProfit;
    trade.result = null;
    return trade;
  }

  private calculatePips(
    pair: string,
    entry: number,
    exit: number,
    direction: TradeDirection,
  ): number {
    // For EUR/USD, 1 pip = 0.0001
    // This is simplified - should handle different pairs differently
    const pipValue = 0.0001;
    const pips = Math.abs(exit - entry) / pipValue;
    return Math.round(pips * 100) / 100;
  }

  private calculateRiskReward(
    entry: number,
    stopLoss: number,
    takeProfit: number,
    direction: TradeDirection,
  ): number {
    const risk = Math.abs(entry - stopLoss);
    const reward = Math.abs(takeProfit - entry);
    return risk > 0 ? reward / risk : 0;
  }

  calculateMetrics(trades: BacktestResult[]): BacktestMetrics {
    const completedTrades = trades.filter((t) => t.result !== null);
    const winningTrades = completedTrades.filter((t) => t.result === TradeResult.WIN);
    const losingTrades = completedTrades.filter((t) => t.result === TradeResult.LOSS);

    const totalTrades = completedTrades.length;
    const wins = winningTrades.length;
    const losses = losingTrades.length;

    const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;

    const totalPips = completedTrades.reduce((sum, t) => sum + (Number(t.pips) || 0), 0);

    const winPips = winningTrades.reduce((sum, t) => sum + (Number(t.pips) || 0), 0);
    const lossPips = losingTrades.reduce((sum, t) => sum + Math.abs(Number(t.pips) || 0), 0);

    const averageWin = wins > 0 ? winPips / wins : 0;
    const averageLoss = losses > 0 ? lossPips / losses : 0;

    const profitFactor = averageLoss > 0 ? (averageWin * wins) / (averageLoss * losses) : 0;

    // Calculate max drawdown (simplified)
    let maxDrawdown = 0;
    let peak = 0;
    let current = 0;
    for (const trade of completedTrades) {
      current += Number(trade.pips) || 0;
      if (current > peak) peak = current;
      const drawdown = peak - current;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    }

    const riskRewardRatios = completedTrades
      .map((t) => Number(t.riskRewardRatio) || 0)
      .filter((rr) => rr > 0);
    const averageRiskReward =
      riskRewardRatios.length > 0
        ? riskRewardRatios.reduce((a, b) => a + b, 0) / riskRewardRatios.length
        : 0;

    return {
      totalTrades,
      winningTrades: wins,
      losingTrades: losses,
      winRate: Math.round(winRate * 100) / 100,
      totalPips: Math.round(totalPips * 100) / 100,
      averageWin: Math.round(averageWin * 100) / 100,
      averageLoss: Math.round(averageLoss * 100) / 100,
      profitFactor: Math.round(profitFactor * 100) / 100,
      maxDrawdown: Math.round(maxDrawdown * 100) / 100,
      averageRiskReward: Math.round(averageRiskReward * 100) / 100,
    };
  }

  async getBacktestResults(pair?: string): Promise<BacktestResult[]> {
    const where: any = {};
    if (pair) {
      where.pair = pair;
    }

    return await this.backtestResultRepository.find({
      where,
      order: { entryTime: 'DESC' },
    });
  }
}

