import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { HistoricalData } from '../../entities/historical-data.entity';
import { Timeframe } from '../../entities/market-config.entity';

export interface OHLCVData {
  timestamp: Date;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  spread?: number;
}

@Injectable()
export class DataService {
  constructor(
    @InjectRepository(HistoricalData)
    private historicalDataRepository: Repository<HistoricalData>,
  ) {}

  // HU-1.1: Obtener datos históricos
  async importHistoricalData(
    pair: string,
    timeframe: Timeframe,
    data: OHLCVData[],
  ): Promise<HistoricalData[]> {
    if (!data || data.length === 0) {
      throw new BadRequestException('No hay datos para importar');
    }

    // Validate data quality
    const sortedData = data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    
    // Check for gaps (simplified - could be more sophisticated)
    for (let i = 1; i < sortedData.length; i++) {
      const prev = sortedData[i - 1];
      const curr = sortedData[i];
      
      if (curr.open !== prev.close) {
        // This is a gap - in real scenario we might want to handle this
        console.warn(`Gap detected at ${curr.timestamp}`);
      }
    }

    const entities = sortedData.map((item) => {
      const data = new HistoricalData();
      data.pair = pair;
      data.timeframe = timeframe;
      data.timestamp = item.timestamp;
      data.open = item.open;
      data.high = item.high;
      data.low = item.low;
      data.close = item.close;
      data.volume = item.volume ?? null;
      data.spread = item.spread ?? null;
      return data;
    });

    // Use upsert to avoid duplicates
    return await this.historicalDataRepository.save(entities);
  }

  async getHistoricalData(
    pair: string,
    timeframe: Timeframe,
    startDate?: Date,
    endDate?: Date,
  ): Promise<HistoricalData[]> {
    const where: any = { pair, timeframe };
    
    if (startDate && endDate) {
      where.timestamp = Between(startDate, endDate);
    } else if (startDate) {
      where.timestamp = Between(startDate, new Date());
    }

    return await this.historicalDataRepository.find({
      where,
      order: { timestamp: 'ASC' },
    });
  }

  async getLatestData(
    pair: string,
    timeframe: Timeframe,
    limit: number = 1,
  ): Promise<HistoricalData[]> {
    return await this.historicalDataRepository.find({
      where: { pair, timeframe },
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async deleteHistoricalData(
    pair: string,
    timeframe: Timeframe,
  ): Promise<void> {
    await this.historicalDataRepository.delete({ pair, timeframe });
  }
}

