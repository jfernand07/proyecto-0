import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistoricalData } from '../../entities/historical-data.entity';
import { TechnicalIndicator } from '../../entities/technical-indicator.entity';
import { Setup } from '../../entities/setup.entity';
import { BacktestResult } from '../../entities/backtest-result.entity';
import { DataService } from './data.service';
import { IndicatorsService } from './indicators.service';
import { TrendService } from './trend.service';
import { BacktestService } from './backtest.service';
import { DataController } from './data.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      HistoricalData,
      TechnicalIndicator,
      Setup,
      BacktestResult,
    ]),
  ],
  controllers: [DataController],
  providers: [DataService, IndicatorsService, TrendService, BacktestService],
  exports: [DataService, IndicatorsService, TrendService, BacktestService],
})
export class DataModule {}

