import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ExecutionService } from './execution.service';
import { BrokerService } from './broker.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Decision } from '../../entities/decision.entity';

@Controller('execution')
export class ExecutionController {
  constructor(
    private readonly executionService: ExecutionService,
    private readonly brokerService: BrokerService,
    @InjectRepository(Decision)
    private decisionRepository: Repository<Decision>,
  ) {}

  // HU-5.1: Conectar broker en demo
  @Post('broker/connect')
  async connectBroker(@Body() body: { apiKey?: string; apiSecret?: string; isDemo?: boolean }) {
    return await this.brokerService.connect(body.apiKey, body.apiSecret, body.isDemo ?? true);
  }

  // HU-5.2: Ejecutar solo trades aprobados
  @Post('trade/:decisionId')
  async executeTrade(
    @Param('decisionId') decisionId: string,
    @Body() body: { accountBalance: number },
  ) {
    const decision = await this.decisionRepository.findOne({ where: { id: decisionId } });
    if (!decision) {
      throw new Error(`Decision ${decisionId} not found`);
    }

    return await this.executionService.executeTrade(decision, body.accountBalance);
  }

  @Post('trade/:tradeId/close')
  async closeTrade(@Param('tradeId') tradeId: string, @Body() body: { exitPrice: number }) {
    return await this.executionService.closeTrade(tradeId, body.exitPrice);
  }

  @Get('trades/open')
  async getOpenTrades() {
    return await this.executionService.getOpenTrades();
  }

  @Get('trades/:tradeId')
  async getTrade(@Param('tradeId') tradeId: string) {
    return await this.executionService.getTrade(tradeId);
  }
}

