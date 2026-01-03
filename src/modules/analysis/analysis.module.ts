import { Module } from '@nestjs/common';
import { AnalysisService } from './analysis.service';
import { AnalysisController } from './analysis.controller';
import { DataModule } from '../data/data.module';
import { DecisionModule } from '../decision/decision.module';
import { AlertsModule } from '../alerts/alerts.module';
import { ConfigModule } from '../config/config.module';
import { NewsModule } from '../news/news.module';

@Module({
  imports: [DataModule, DecisionModule, AlertsModule, ConfigModule, NewsModule],
  controllers: [AnalysisController],
  providers: [AnalysisService],
  exports: [AnalysisService],
})
export class AnalysisModule {}

