import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule as TradingConfigModule } from './modules/config/config.module';
import { DataModule } from './modules/data/data.module';
import { DecisionModule } from './modules/decision/decision.module';
import { AlertsModule } from './modules/alerts/alerts.module';
import { AnalysisModule } from './modules/analysis/analysis.module';
import { ExecutionModule } from './modules/execution/execution.module';
import { NewsModule } from './modules/news/news.module';
import { getDatabaseConfig } from './config/database.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(getDatabaseConfig()),
    TradingConfigModule,
    DataModule,
    DecisionModule,
    AlertsModule,
    AnalysisModule,
    ExecutionModule,
    NewsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
