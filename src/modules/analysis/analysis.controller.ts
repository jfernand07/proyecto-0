import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { AnalysisService } from './analysis.service';

@Controller('analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  // HU-4.1: Crear endpoint de análisis
  @Get(':pair')
  async analyzeMarket(@Param('pair') pair: string) {
    return await this.analysisService.analyzeMarket(pair);
  }

  // HU-4.2: Integrar IA como capa de razonamiento
  @Post(':pair/ai')
  async analyzeWithAI(
    @Param('pair') pair: string,
    @Body() body: { context?: any },
  ) {
    return await this.analysisService.analyzeWithAI(pair, body.context);
  }
}

