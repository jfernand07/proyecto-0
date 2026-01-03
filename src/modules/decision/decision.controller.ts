import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { DecisionService } from './decision.service';
import { DecisionType } from '../../entities/decision.entity';

@Controller('decision')
export class DecisionController {
  constructor(private readonly decisionService: DecisionService) {}

  @Get('latest/:pair')
  async getLatestDecision(@Param('pair') pair: string) {
    return await this.decisionService.getLatestDecision(pair);
  }

  @Get()
  async getDecisions(
    @Query('pair') pair?: string,
    @Query('type') type?: DecisionType,
    @Query('limit') limit?: number,
  ) {
    return await this.decisionService.getDecisions(pair, type, limit ? parseInt(limit.toString()) : undefined);
  }
}

