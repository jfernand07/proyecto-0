import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Trade, TradeStatus, TradeDirection, TradeResult } from '../../entities/trade.entity';
import { Decision, DecisionType } from '../../entities/decision.entity';
import { BrokerService } from './broker.service';
import { ConfigService } from '../config/config.service';
import { RiskManagement } from '../../entities/risk-management.entity';

@Injectable()
export class ExecutionService {
  private readonly logger = new Logger(ExecutionService.name);

  constructor(
    @InjectRepository(Trade)
    private tradeRepository: Repository<Trade>,
    private brokerService: BrokerService,
    private configService: ConfigService,
  ) {}

  // HU-5.2: Ejecutar solo trades aprobados
  async executeTrade(decision: Decision, accountBalance: number): Promise<Trade> {
    // Only execute if decision type is EXECUTE
    if (decision.decisionType !== DecisionType.EXECUTE) {
      throw new BadRequestException(
        `No se puede ejecutar trade. Decisión: ${decision.decisionType}. Se requiere EXECUTE.`,
      );
    }

    // Check risk management limits
    const riskManagement = await this.configService.getActiveRiskManagement();
    if (!riskManagement) {
      throw new BadRequestException('No hay gestión de riesgo configurada');
    }

    // Calculate position size based on risk
    const riskPercent = Number(riskManagement.riskPercentPerTrade);
    const riskAmount = (accountBalance * riskPercent) / 100;

    // Calculate lot size (simplified - in real implementation, consider pip value, pair, etc.)
    const entryPrice = Number(decision.entryPrice);
    const stopLoss = Number(decision.stopLoss);
    const riskDistance = Math.abs(entryPrice - stopLoss);
    const lotSize = this.calculateLotSize(riskAmount, riskDistance, decision.pair);

    // Validate daily limits
    const todayTrades = await this.getTodayTradesCount(decision.pair);
    if (todayTrades >= Number(riskManagement.maxDailyTrades)) {
      throw new BadRequestException(
        `Límite diario de trades alcanzado: ${riskManagement.maxDailyTrades}`,
      );
    }

    // Create trade record
    const trade = this.tradeRepository.create({
      pair: decision.pair,
      direction: decision.direction as TradeDirection,
      status: TradeStatus.PENDING,
      entryTime: new Date(),
      entryPrice,
      stopLoss,
      takeProfit: Number(decision.takeProfit),
      lotSize,
      riskAmount,
      metadata: {
        decisionId: decision.id,
        probability: decision.probability,
      },
    });

    const savedTrade = await this.tradeRepository.save(trade);

    try {
      // Place order with broker
      const brokerOrder = await this.brokerService.placeOrder(
        decision.pair,
        decision.direction as 'BUY' | 'SELL',
        lotSize,
        entryPrice,
        stopLoss,
        Number(decision.takeProfit),
      );

      // Update trade with broker order ID
      savedTrade.status = TradeStatus.OPEN;
      savedTrade.brokerOrderId = brokerOrder.orderId;
      await this.tradeRepository.save(savedTrade);

      this.logger.log(`Trade executed: ${savedTrade.id} - ${decision.direction} ${decision.pair}`);

      return savedTrade;
    } catch (error) {
      this.logger.error(`Failed to execute trade: ${error.message}`);
      savedTrade.status = TradeStatus.CANCELLED;
      await this.tradeRepository.save(savedTrade);
      throw error;
    }
  }

  private calculateLotSize(
    riskAmount: number,
    riskDistance: number,
    pair: string,
  ): number {
    // Simplified lot size calculation
    // In real implementation, consider:
    // - Pip value for the pair
    // - Contract size
    // - Account currency vs pair currency

    // For EUR/USD: 1 pip = $10 per standard lot (100,000 units)
    // riskDistance is in price units, need to convert to pips
    // For EUR/USD: 1 pip = 0.0001
    const pipValue = 0.0001; // This varies by pair
    const pips = riskDistance / pipValue;
    const pipValuePerLot = 10; // $10 per pip per standard lot for EUR/USD

    if (pips === 0) return 0.01; // Minimum lot size

    const lots = riskAmount / (pips * pipValuePerLot);
    
    // Round to 2 decimal places (0.01, 0.02, etc.)
    return Math.max(0.01, Math.round(lots * 100) / 100);
  }

  async closeTrade(tradeId: string, exitPrice: number): Promise<Trade> {
    const trade = await this.tradeRepository.findOne({ where: { id: tradeId } });
    if (!trade) {
      throw new BadRequestException(`Trade ${tradeId} no encontrado`);
    }

    if (trade.status !== TradeStatus.OPEN) {
      throw new BadRequestException(`Trade ${tradeId} no está abierto`);
    }

    try {
      // Close order with broker
      if (trade.brokerOrderId) {
        await this.brokerService.closeOrder(trade.brokerOrderId, exitPrice);
      }

      // Calculate result
      const entryPrice = Number(trade.entryPrice);
      const pipValue = 0.0001;
      const pips = (exitPrice - entryPrice) / pipValue;
      const pipValuePerLot = 10;
      const profit = pips * pipValuePerLot * Number(trade.lotSize);

      let result: TradeResult;
      if (profit > 0) {
        result = TradeResult.WIN;
      } else if (profit < 0) {
        result = TradeResult.LOSS;
      } else {
        result = TradeResult.BREAKEVEN;
      }

      trade.status = TradeStatus.CLOSED;
      trade.exitTime = new Date();
      trade.exitPrice = exitPrice;
      trade.result = result;
      trade.pips = Math.round(pips * 100) / 100;
      trade.profit = Math.round(profit * 100) / 100;

      await this.tradeRepository.save(trade);

      this.logger.log(
        `Trade closed: ${tradeId} - Result: ${result} - Pips: ${trade.pips} - Profit: ${trade.profit}`,
      );

      return trade;
    } catch (error) {
      this.logger.error(`Failed to close trade: ${error.message}`);
      throw error;
    }
  }

  async getTodayTradesCount(pair?: string): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Fix the query properly
    const trades = await this.tradeRepository.find();
    const todayTrades = trades.filter((t) => {
      const entryDate = new Date(t.entryTime);
      return entryDate >= today && entryDate < tomorrow && (!pair || t.pair === pair);
    });

    return todayTrades.length;
  }

  async getOpenTrades(): Promise<Trade[]> {
    return await this.tradeRepository.find({
      where: { status: TradeStatus.OPEN },
      order: { entryTime: 'DESC' },
    });
  }

  async getTrade(tradeId: string): Promise<Trade> {
    const trade = await this.tradeRepository.findOne({ where: { id: tradeId } });
    if (!trade) {
      throw new BadRequestException(`Trade ${tradeId} no encontrado`);
    }
    return trade;
  }
}

