import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from './config.service';
import { MarketConfig, MarketType, Timeframe } from '../../entities/market-config.entity';
import { RiskManagement } from '../../entities/risk-management.entity';

@Controller('config')
export class ConfigController {
  constructor(private readonly configService: ConfigService) {}

  // HU-0.1: Definir mercado y reglas base
  @Post('market')
  @HttpCode(HttpStatus.CREATED)
  async createMarketConfig(
    @Body()
    body: {
      market: MarketType;
      pair: string;
      timeframe: Timeframe;
      riskPerTrade: number;
      minRiskReward: number;
      considerNews: boolean;
    },
  ): Promise<MarketConfig> {
    return await this.configService.createMarketConfig(body);
  }

  @Get('market')
  async getMarketConfig(): Promise<MarketConfig | null> {
    return await this.configService.getMarketConfig();
  }

  @Put('market/:id/lock')
  async lockMarketConfig(@Param('id') id: string): Promise<MarketConfig> {
    return await this.configService.lockMarketConfig(id);
  }

  // HU-0.2: Definir gestión de riesgo
  @Post('risk')
  @HttpCode(HttpStatus.CREATED)
  async createRiskManagement(
    @Body()
    body: {
      riskPercentPerTrade: number;
      maxDailyDrawdown: number;
      maxDailyTrades: number;
      maxPositionSize?: number;
    },
  ): Promise<RiskManagement> {
    return await this.configService.createRiskManagement(body);
  }

  @Get('risk')
  async getRiskManagement(): Promise<RiskManagement | null> {
    return await this.configService.getActiveRiskManagement();
  }

  @Put('risk/:id')
  async updateRiskManagement(
    @Param('id') id: string,
    @Body() body: Partial<RiskManagement>,
  ): Promise<RiskManagement> {
    return await this.configService.updateRiskManagement(id, body);
  }
}

