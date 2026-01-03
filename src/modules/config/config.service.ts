import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MarketConfig, MarketType, Timeframe } from '../../entities/market-config.entity';
import { RiskManagement } from '../../entities/risk-management.entity';

@Injectable()
export class ConfigService {
  constructor(
    @InjectRepository(MarketConfig)
    private marketConfigRepository: Repository<MarketConfig>,
    @InjectRepository(RiskManagement)
    private riskManagementRepository: Repository<RiskManagement>,
  ) {}

  // HU-0.1: Definir mercado y reglas base
  async createMarketConfig(config: {
    market: MarketType;
    pair: string;
    timeframe: Timeframe;
    riskPerTrade: number;
    minRiskReward: number;
    considerNews: boolean;
  }): Promise<MarketConfig> {
    // Check if there's already a locked config
    const existing = await this.marketConfigRepository.findOne({
      where: { isLocked: true },
    });

    if (existing) {
      throw new ConflictException('Ya existe una configuración bloqueada. No se pueden cambiar las reglas después de ser establecidas.');
    }

    // Validate risk per trade
    if (config.riskPerTrade <= 0 || config.riskPerTrade > 10) {
      throw new BadRequestException('El riesgo por trade debe estar entre 0 y 10%');
    }

    // Validate risk reward
    if (config.minRiskReward < 1) {
      throw new BadRequestException('El risk/reward mínimo debe ser mayor a 1');
    }

    const marketConfig = this.marketConfigRepository.create({
      ...config,
      isLocked: false, // Will be locked after initial setup
    });

    return await this.marketConfigRepository.save(marketConfig);
  }

  async getMarketConfig(): Promise<MarketConfig | null> {
    return await this.marketConfigRepository.findOne({
      order: { createdAt: 'DESC' },
    });
  }

  async lockMarketConfig(id: string): Promise<MarketConfig> {
    const config = await this.marketConfigRepository.findOne({ where: { id } });
    if (!config) {
      throw new BadRequestException('Configuración no encontrada');
    }

    config.isLocked = true;
    return await this.marketConfigRepository.save(config);
  }

  // HU-0.2: Definir gestión de riesgo
  async createRiskManagement(config: {
    riskPercentPerTrade: number;
    maxDailyDrawdown: number;
    maxDailyTrades: number;
    maxPositionSize?: number;
  }): Promise<RiskManagement> {
    // Validate risk percent
    if (config.riskPercentPerTrade <= 0 || config.riskPercentPerTrade > 10) {
      throw new BadRequestException('El riesgo por trade debe estar entre 0 y 10%');
    }

    // Validate drawdown
    if (config.maxDailyDrawdown <= 0 || config.maxDailyDrawdown > 20) {
      throw new BadRequestException('El drawdown diario debe estar entre 0 y 20%');
    }

    // Validate max trades
    if (config.maxDailyTrades <= 0 || config.maxDailyTrades > 10) {
      throw new BadRequestException('El máximo de trades diarios debe estar entre 1 y 10');
    }

    // Deactivate previous risk management
    await this.riskManagementRepository.update({ isActive: true }, { isActive: false });

    const riskManagement = this.riskManagementRepository.create({
      ...config,
      isActive: true,
    });

    return await this.riskManagementRepository.save(riskManagement);
  }

  async getActiveRiskManagement(): Promise<RiskManagement | null> {
    return await this.riskManagementRepository.findOne({
      where: { isActive: true },
    });
  }

  async updateRiskManagement(id: string, config: Partial<RiskManagement>): Promise<RiskManagement> {
    const riskManagement = await this.riskManagementRepository.findOne({ where: { id } });
    if (!riskManagement) {
      throw new BadRequestException('Gestión de riesgo no encontrada');
    }

    Object.assign(riskManagement, config);
    return await this.riskManagementRepository.save(riskManagement);
  }
}

