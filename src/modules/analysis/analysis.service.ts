import { Injectable } from '@nestjs/common';
import { IndicatorsService } from '../data/indicators.service';
import { TrendService } from '../data/trend.service';
import { DataService } from '../data/data.service';
import { DecisionService } from '../decision/decision.service';
import { AlertsService } from '../alerts/alerts.service';
import { ConfigService } from '../config/config.service';
import { NewsService } from '../news/news.service';
import { Timeframe } from '../../entities/market-config.entity';
import { AlertChannel } from '../../entities/alert.entity';
import { NewsEvent } from '../../entities/news-event.entity';

@Injectable()
export class AnalysisService {
  constructor(
    private dataService: DataService,
    private indicatorsService: IndicatorsService,
    private trendService: TrendService,
    private decisionService: DecisionService,
    private alertsService: AlertsService,
    private configService: ConfigService,
    private newsService: NewsService,
  ) {}

  // HU-4.1 & HU-4.2: Endpoint de análisis con IA
  async analyzeMarket(pair: string): Promise<any> {
    try {
      // Get latest data
      const h4Data = await this.dataService.getLatestData(pair, Timeframe.H4, 1);
      const d1Data = await this.dataService.getLatestData(pair, Timeframe.D1, 1);

      if (!h4Data || h4Data.length === 0 || !d1Data || d1Data.length === 0) {
        throw new Error('No hay suficientes datos históricos');
      }

      // Get indicators
      const h4Indicator = await this.indicatorsService.getLatestIndicator(pair, Timeframe.H4);
      const d1Indicator = await this.indicatorsService.getLatestIndicator(pair, Timeframe.D1);

      if (!h4Indicator || !d1Indicator) {
        throw new Error('No hay indicadores calculados. Ejecuta primero el cálculo de indicadores.');
      }

      // Get market config for risk parameters
      const marketConfig = await this.configService.getMarketConfig();
      const minRiskReward = marketConfig ? Number(marketConfig.minRiskReward) : 1.5;

      const currentPrice = Number(h4Data[0].close);
      const atr = Number(h4Indicator.atr14);

      // Detect setup
      const setup = await this.trendService.detectSetup(
        pair,
        Timeframe.H4,
        h4Indicator,
        currentPrice,
      );

      // Get recent news if considerNews is enabled
      let recentNews: NewsEvent[] | undefined = undefined;
      if (marketConfig?.considerNews) {
        recentNews = await this.newsService.getRecentNews(24, pair);
      }

      // Evaluate with decision engine (including news)
      const decisionResult = await this.decisionService.evaluateSetup(
        pair,
        d1Indicator,
        h4Indicator,
        setup,
        currentPrice,
        atr,
        minRiskReward,
        recentNews,
      );

      // If decision is ALERT or EXECUTE, create alert
      if (decisionResult.decisionType !== 'IGNORE') {
        await this.alertsService.createAlertFromDecision(
          decisionResult.decision,
          AlertChannel.TELEGRAM,
        );
      }

      return {
        pair,
        timestamp: new Date(),
        currentPrice,
        setup: {
          status: setup.status,
          trendDirection: setup.trendDirection,
          rsi: setup.rsi,
          adx: setup.adx,
        },
        decision: {
          probability: decisionResult.probability,
          decisionType: decisionResult.decisionType,
          direction: decisionResult.decision.direction,
          entryPrice: decisionResult.decision.entryPrice,
          stopLoss: decisionResult.decision.stopLoss,
          takeProfit: decisionResult.decision.takeProfit,
          reasons: decisionResult.reasons,
        },
        indicators: {
          h4: {
            ema50: h4Indicator.ema50,
            ema200: h4Indicator.ema200,
            rsi: h4Indicator.rsi14,
            adx: h4Indicator.adx14,
            atr: h4Indicator.atr14,
          },
          d1: {
            ema50: d1Indicator.ema50,
            ema200: d1Indicator.ema200,
          },
        },
      };
    } catch (error) {
      throw new Error(`Error en análisis de mercado: ${error.message}`);
    }
  }

  // HU-4.2: Integrar IA como capa de razonamiento (simplificado)
  async analyzeWithAI(pair: string, context: any): Promise<any> {
    // This is a placeholder for AI integration
    // In a real implementation, you would call an AI service (OpenAI, etc.)
    // For now, we'll enhance the analysis with additional context reasoning

    const basicAnalysis = await this.analyzeMarket(pair);

    // AI-enhanced reasoning (simulated)
    const aiReasoning = {
      marketContext: 'Contexto del mercado analizado',
      riskAssessment: basicAnalysis.decision.probability >= 58 ? 'Alto' : 'Medio',
      recommendation: basicAnalysis.decision.decisionType === 'EXECUTE' 
        ? 'Ejecutar trade recomendado' 
        : basicAnalysis.decision.decisionType === 'ALERT' 
        ? 'Monitorear setup' 
        : 'Evitar trade',
    };

    return {
      ...basicAnalysis,
      aiReasoning,
    };
  }
}

