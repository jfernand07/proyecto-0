import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Trade } from '../../entities/trade.entity';
import { Decision } from '../../entities/decision.entity';
import { ExecutionService } from './execution.service';
import { BrokerService } from './broker.service';
import { ExecutionController } from './execution.controller';
import { ConfigModule } from '../config/config.module';

@Module({
  imports: [TypeOrmModule.forFeature([Trade, Decision]), ConfigModule],
  controllers: [ExecutionController],
  providers: [ExecutionService, BrokerService],
  exports: [ExecutionService, BrokerService],
})
export class ExecutionModule {}

