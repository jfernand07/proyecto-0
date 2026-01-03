import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { DataService, OHLCVData } from './data.service';
import { IndicatorsService } from './indicators.service';
import { TrendService } from './trend.service';
import { BacktestService } from './backtest.service';
import { Timeframe } from '../../entities/market-config.entity';
import { Setup, SetupStatus } from '../../entities/setup.entity';

@Controller('data')
export class DataController {
  constructor(
    private readonly dataService: DataService,
    private readonly indicatorsService: IndicatorsService,
    private readonly trendService: TrendService,
    private readonly backtestService: BacktestService,
  ) {}

  // HU-1.1: Obtener datos históricos
  @Post('historical/:pair/:timeframe')
  @HttpCode(HttpStatus.CREATED)
  async importHistoricalData(
    @Param('pair') pair: string,
    @Param('timeframe') timeframe: Timeframe,
    @Body() data: OHLCVData[],
  ) {
    return await this.dataService.importHistoricalData(pair, timeframe, data);
  }

  @Get('historical/:pair/:timeframe')
  async getHistoricalData(
    @Param('pair') pair: string,
    @Param('timeframe') timeframe: Timeframe,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    const start = startDate ? new Date(startDate) : undefined;
    const end = endDate ? new Date(endDate) : undefined;
    return await this.dataService.getHistoricalData(pair, timeframe, start, end);
  }

  // HU-1.2: Calcular indicadores técnicos
  @Post('indicators/:pair/:timeframe/calculate')
  @HttpCode(HttpStatus.CREATED)
  async calculateIndicators(
    @Param('pair') pair: string,
    @Param('timeframe') timeframe: Timeframe,
  ) {
    const historicalData = await this.dataService.getHistoricalData(pair, timeframe);
    return await this.indicatorsService.calculateIndicators(pair, timeframe, historicalData);
  }

  @Get('indicators/:pair/:timeframe')
  async getIndicators(
    @Param('pair') pair: string,
    @Param('timeframe') timeframe: Timeframe,
    @Query('limit') limit?: number,
  ) {
    return await this.indicatorsService.getIndicators(pair, timeframe, limit);
  }

  // HU-1.3 & HU-1.4: Detectar tendencia y setup
  @Post('setup/:pair/:timeframe/detect')
  @HttpCode(HttpStatus.CREATED)
  async detectSetup(
    @Param('pair') pair: string,
    @Param('timeframe') timeframe: Timeframe,
  ) {
    const latestIndicator = await this.indicatorsService.getLatestIndicator(pair, timeframe);
    if (!latestIndicator) {
      throw new Error('No hay indicadores calculados');
    }

    const latestData = await this.dataService.getLatestData(pair, timeframe, 1);
    if (!latestData || latestData.length === 0) {
      throw new Error('No hay datos históricos');
    }

    const currentPrice = Number(latestData[0].close);
    return await this.trendService.detectSetup(pair, timeframe, latestIndicator, currentPrice);
  }

  @Get('setup/:pair/:timeframe')
  async getSetups(
    @Param('pair') pair: string,
    @Param('timeframe') timeframe: Timeframe,
    @Query('status') status?: SetupStatus,
    @Query('limit') limit?: number,
  ) {
    return await this.trendService.getSetups(pair, timeframe, status, limit);
  }

  // HU-1.5: Backtest
  @Post('backtest/:pair')
  @HttpCode(HttpStatus.CREATED)
  async runBacktest(
    @Param('pair') pair: string,
    @Body()
    body: {
      riskPercent?: number;
      minRiskReward?: number;
    },
  ) {
    const h4Data = await this.dataService.getHistoricalData(pair, Timeframe.H4);
    const h4Indicators = await this.indicatorsService.getIndicators(pair, Timeframe.H4);
    const d1Indicators = await this.indicatorsService.getIndicators(pair, Timeframe.D1);
    const setups = await this.trendService.getSetups(pair, Timeframe.H4, SetupStatus.VALID);

    // Process all setups
    const allSetups: Setup[] = [];
    for (let i = 200; i < h4Indicators.length; i++) {
      const indicator = h4Indicators[i];
      const dataPoint = h4Data.find((d) => d.timestamp.getTime() === indicator.timestamp.getTime());
      if (dataPoint) {
        const setup = await this.trendService.detectSetup(
          pair,
          Timeframe.H4,
          indicator,
          Number(dataPoint.close),
        );
        allSetups.push(setup);
      }
    }

    return await this.backtestService.runBacktest(
      pair,
      h4Data,
      h4Indicators,
      d1Indicators,
      allSetups,
      body.riskPercent || 2,
      body.minRiskReward || 1.5,
    );
  }

  @Get('backtest/results')
  async getBacktestResults(@Query('pair') pair?: string) {
    return await this.backtestService.getBacktestResults(pair);
  }
}

