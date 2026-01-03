import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { NewsService } from './news.service';
import { NewsEvent, NewsImpact } from '../../entities/news-event.entity';

@Controller('news')
export class NewsController {
  constructor(private readonly newsService: NewsService) {}

  @Get('forex')
  async getForexNews(
    @Query('pair') pair?: string,
    @Query('hours') hours?: number,
  ) {
    return await this.newsService.fetchForexNews(pair, hours || 24);
  }

  @Get('relevant/:pair')
  async getRelevantNews(
    @Param('pair') pair: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('minImpact') minImpact?: NewsImpact,
  ) {
    const fromDate = from ? new Date(from) : undefined;
    const toDate = to ? new Date(to) : undefined;
    return await this.newsService.getRelevantNews(
      pair,
      fromDate,
      toDate,
      minImpact || NewsImpact.LOW,
    );
  }

  @Get('recent')
  async getRecentNews(
    @Query('hours') hours?: number,
    @Query('pair') pair?: string,
  ) {
    return await this.newsService.getRecentNews(hours || 24, pair);
  }

  @Post()
  async createNews(@Body() news: Partial<NewsEvent>) {
    return await this.newsService.createNewsEvent(news);
  }

  @Post(':id/process')
  async markAsProcessed(@Param('id') id: string) {
    await this.newsService.markAsProcessed(id);
    return { message: 'Noticia marcada como procesada' };
  }
}


