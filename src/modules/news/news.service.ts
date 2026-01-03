import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, MoreThanOrEqual } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { NewsEvent, NewsImpact, NewsCategory, NewsSentiment } from '../../entities/news-event.entity';
import axios from 'axios';

export interface NewsAPIParams {
  apiKey?: string;
  sources?: string[];
  q?: string;
  from?: string;
  to?: string;
  language?: string;
  sortBy?: 'relevancy' | 'popularity' | 'publishedAt';
}

@Injectable()
export class NewsService {
  private readonly logger = new Logger(NewsService.name);
  private readonly newsAPIKey: string;
  private readonly newsAPIUrl = 'https://newsapi.org/v2';

  constructor(
    @InjectRepository(NewsEvent)
    private newsRepository: Repository<NewsEvent>,
    private configService: ConfigService,
  ) {
    this.newsAPIKey = this.configService.get<string>('NEWS_API_KEY') || '';
  }

  // Obtener noticias desde NewsAPI
  async fetchNewsFromAPI(
    query: string,
    from?: Date,
    to?: Date,
    sources?: string[],
  ): Promise<NewsEvent[]> {
    if (!this.newsAPIKey) {
      this.logger.warn('NEWS_API_KEY no configurada. No se pueden obtener noticias de NewsAPI.');
      return [];
    }

    try {
      const params: any = {
        apiKey: this.newsAPIKey,
        q: query,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 100,
      };

      if (from) {
        params.from = from.toISOString();
      }
      if (to) {
        params.to = to.toISOString();
      }
      if (sources && sources.length > 0) {
        params.sources = sources.join(',');
      }

      const response = await axios.get(`${this.newsAPIUrl}/everything`, { params });

      if (response.data.status === 'ok' && response.data.articles) {
        const newsEvents: NewsEvent[] = [];

        for (const article of response.data.articles) {
          const newsEvent = await this.parseArticleToNewsEvent(article, query);
          if (newsEvent) {
            newsEvents.push(newsEvent);
          }
        }

        // Guardar noticias en la base de datos
        if (newsEvents.length > 0) {
          const saved = await this.newsRepository.save(newsEvents);
          this.logger.log(`Se obtuvieron y guardaron ${saved.length} noticias`);
          return saved;
        }
      }

      return [];
    } catch (error) {
      this.logger.error(`Error al obtener noticias de NewsAPI: ${error.message}`);
      return [];
    }
  }

  // Obtener noticias económicas específicas para Forex
  async fetchForexNews(pair?: string, hoursBack: number = 24): Promise<NewsEvent[]> {
    const queries = [
      'forex OR currency OR EUR USD OR GBP USD OR USD JPY',
      'Federal Reserve OR ECB OR Bank of England OR BOJ',
      'inflation OR interest rate OR GDP OR employment',
      'EUR/USD OR GBP/USD OR USD/JPY OR USD/CHF',
    ];

    if (pair) {
      queries.push(`${pair} OR ${pair.replace('/', ' ')}`);
    }

    const to = new Date();
    const from = new Date(to.getTime() - hoursBack * 60 * 60 * 1000);

    const allNews: NewsEvent[] = [];

    for (const query of queries) {
      const news = await this.fetchNewsFromAPI(query, from, to);
      allNews.push(...news);
    }

    // Eliminar duplicados basados en URL
    const uniqueNews = this.removeDuplicates(allNews);

    // Calcular relevancia y actualizar
    for (const news of uniqueNews) {
      if (!news.relevanceScore) {
        news.relevanceScore = this.calculateRelevanceScore(news, pair);
        await this.newsRepository.save(news);
      }
    }

    // Ordenar por relevancia
    return uniqueNews.sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0));
  }

  // Parsear artículo a NewsEvent
  private async parseArticleToNewsEvent(article: any, query: string): Promise<NewsEvent | null> {
    if (!article.title || !article.publishedAt) {
      return null;
    }

    // Verificar si ya existe
    const existing = await this.newsRepository.findOne({
      where: { url: article.url },
    });

    if (existing) {
      return null; // Ya existe
    }

    const newsEvent = new NewsEvent();
    newsEvent.title = article.title;
    newsEvent.description = article.description || article.content;
    newsEvent.url = article.url;
    newsEvent.source = article.source?.name || 'Unknown';
    newsEvent.publishedAt = new Date(article.publishedAt);
    newsEvent.category = this.categorizeNews(article.title, article.description);
    newsEvent.impact = this.estimateImpact(article.title, article.description);
    newsEvent.sentiment = this.analyzeSentiment(article.title, article.description);
    const extractedPair = this.extractPair(article.title, article.description, query);
    newsEvent.pair = extractedPair || null;
    newsEvent.relevanceScore = this.calculateRelevanceScore(newsEvent);

    return newsEvent;
  }

  // Categorizar noticia
  private categorizeNews(title: string, description?: string): NewsCategory {
    const text = `${title} ${description || ''}`.toLowerCase();

    if (
      text.includes('interest rate') ||
      text.includes('central bank') ||
      text.includes('federal reserve') ||
      text.includes('ecb') ||
      text.includes('boe') ||
      text.includes('boj')
    ) {
      return NewsCategory.CENTRAL_BANK;
    }

    if (
      text.includes('gdp') ||
      text.includes('inflation') ||
      text.includes('employment') ||
      text.includes('unemployment') ||
      text.includes('cpi') ||
      text.includes('nfp') ||
      text.includes('pmi')
    ) {
      return NewsCategory.ECONOMIC_INDICATOR;
    }

    if (text.includes('breaking') || text.includes('urgent')) {
      return NewsCategory.BREAKING;
    }

    if (
      text.includes('analysis') ||
      text.includes('forecast') ||
      text.includes('outlook') ||
      text.includes('prediction')
    ) {
      return NewsCategory.MARKET_ANALYSIS;
    }

    return NewsCategory.OTHER;
  }

  // Estimar impacto
  private estimateImpact(title: string, description?: string): NewsImpact {
    const text = `${title} ${description || ''}`.toLowerCase();

    // Alto impacto
    if (
      text.includes('interest rate') ||
      text.includes('federal reserve') ||
      text.includes('ecb decision') ||
      text.includes('nfp') ||
      text.includes('breaking')
    ) {
      return NewsImpact.HIGH;
    }

    // Medio impacto
    if (
      text.includes('gdp') ||
      text.includes('inflation') ||
      text.includes('employment') ||
      text.includes('pmi')
    ) {
      return NewsImpact.MEDIUM;
    }

    // Bajo impacto
    if (
      text.includes('forecast') ||
      text.includes('analysis') ||
      text.includes('commentary')
    ) {
      return NewsImpact.LOW;
    }

    return NewsImpact.LOW;
  }

  // Analizar sentimiento
  private analyzeSentiment(title: string, description?: string): NewsSentiment {
    const text = `${title} ${description || ''}`.toLowerCase();

    const bullishWords = [
      'rise',
      'increase',
      'growth',
      'strong',
      'positive',
      'surge',
      'rally',
      'gain',
      'up',
      'higher',
      'improve',
    ];

    const bearishWords = [
      'fall',
      'drop',
      'decline',
      'weak',
      'negative',
      'crash',
      'plunge',
      'loss',
      'down',
      'lower',
      'worsen',
    ];

    let bullishCount = 0;
    let bearishCount = 0;

    bullishWords.forEach((word) => {
      if (text.includes(word)) bullishCount++;
    });

    bearishWords.forEach((word) => {
      if (text.includes(word)) bearishCount++;
    });

    if (bullishCount > bearishCount) {
      return NewsSentiment.BULLISH;
    } else if (bearishCount > bullishCount) {
      return NewsSentiment.BEARISH;
    }

    return NewsSentiment.NEUTRAL;
  }

  // Extraer par de divisas
  private extractPair(title: string, description: string | undefined, query?: string): string | null {
    const text = `${title} ${description || ''} ${query || ''}`.toUpperCase();

    // Patrones comunes de pares
    const pairs = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF', 'AUD/USD', 'USD/CAD', 'NZD/USD'];

    for (const pair of pairs) {
      if (text.includes(pair) || text.includes(pair.replace('/', ''))) {
        return pair;
      }
    }

    // Buscar patrones individuales
    if (text.includes('EUR') && text.includes('USD')) {
      return 'EUR/USD';
    }
    if (text.includes('GBP') && text.includes('USD')) {
      return 'GBP/USD';
    }
    if (text.includes('USD') && text.includes('JPY')) {
      return 'USD/JPY';
    }

    return null;
  }

  // Calcular score de relevancia
  private calculateRelevanceScore(news: NewsEvent, targetPair?: string): number {
    let score = 0;

    // Impacto
    switch (news.impact) {
      case NewsImpact.HIGH:
        score += 50;
        break;
      case NewsImpact.MEDIUM:
        score += 30;
        break;
      case NewsImpact.LOW:
        score += 10;
        break;
    }

    // Categoría
    switch (news.category) {
      case NewsCategory.CENTRAL_BANK:
        score += 30;
        break;
      case NewsCategory.ECONOMIC_INDICATOR:
        score += 25;
        break;
      case NewsCategory.BREAKING:
        score += 35;
        break;
      case NewsCategory.MARKET_ANALYSIS:
        score += 15;
        break;
    }

    // Coincidencia de par
    if (targetPair && news.pair === targetPair) {
      score += 20;
    } else if (news.pair) {
      score += 10;
    }

    // Recencia (más reciente = más relevante)
    const hoursSincePublished = (new Date().getTime() - news.publishedAt.getTime()) / (1000 * 60 * 60);
    if (hoursSincePublished < 1) {
      score += 15;
    } else if (hoursSincePublished < 6) {
      score += 10;
    } else if (hoursSincePublished < 24) {
      score += 5;
    }

    return Math.min(100, score);
  }

  // Obtener noticias relevantes para un par en un rango de tiempo
  async getRelevantNews(
    pair: string,
    fromDate?: Date,
    toDate?: Date,
    minImpact: NewsImpact = NewsImpact.LOW,
  ): Promise<NewsEvent[]> {
    const where: any = {};

    if (pair) {
      where.pair = pair;
    }

    if (fromDate && toDate) {
      where.publishedAt = MoreThanOrEqual(fromDate) && LessThanOrEqual(toDate);
    } else if (fromDate) {
      where.publishedAt = MoreThanOrEqual(fromDate);
    } else if (toDate) {
      where.publishedAt = LessThanOrEqual(toDate);
    }

    const news = await this.newsRepository.find({
      where,
      order: { publishedAt: 'DESC', relevanceScore: 'DESC' },
      take: 50,
    });

    // Filtrar por impacto mínimo
    const impactOrder = [NewsImpact.HIGH, NewsImpact.MEDIUM, NewsImpact.LOW, NewsImpact.NONE];
    const minImpactIndex = impactOrder.indexOf(minImpact);

    return news.filter((n) => impactOrder.indexOf(n.impact) <= minImpactIndex);
  }

  // Obtener noticias recientes
  async getRecentNews(hours: number = 24, pair?: string): Promise<NewsEvent[]> {
    const fromDate = new Date();
    fromDate.setHours(fromDate.getHours() - hours);

    return await this.getRelevantNews(pair || '', fromDate, new Date());
  }

  // Eliminar duplicados
  private removeDuplicates(news: NewsEvent[]): NewsEvent[] {
    const seen = new Set<string>();
    return news.filter((n) => {
      const key = n.url || n.title;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  // Guardar noticia manualmente
  async createNewsEvent(news: Partial<NewsEvent>): Promise<NewsEvent> {
    const newsEvent = this.newsRepository.create(news);
    if (!newsEvent.relevanceScore) {
      newsEvent.relevanceScore = this.calculateRelevanceScore(newsEvent as NewsEvent);
    }
    return await this.newsRepository.save(newsEvent);
  }

  // Marcar noticia como procesada
  async markAsProcessed(newsId: string): Promise<void> {
    await this.newsRepository.update(newsId, { isProcessed: true });
  }
}

