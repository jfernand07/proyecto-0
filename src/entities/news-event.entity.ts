import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum NewsImpact {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  NONE = 'NONE',
}

export enum NewsCategory {
  ECONOMIC_INDICATOR = 'ECONOMIC_INDICATOR',
  CENTRAL_BANK = 'CENTRAL_BANK',
  POLITICAL = 'POLITICAL',
  BREAKING = 'BREAKING',
  MARKET_ANALYSIS = 'MARKET_ANALYSIS',
  OTHER = 'OTHER',
}

export enum NewsSentiment {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL',
}

@Entity('news_events')
@Index(['pair', 'publishedAt'])
@Index(['publishedAt', 'impact'])
export class NewsEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  url: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  source: string;

  @Column({ type: 'enum', enum: NewsCategory, default: NewsCategory.OTHER })
  category: NewsCategory;

  @Column({ type: 'enum', enum: NewsImpact, default: NewsImpact.LOW })
  impact: NewsImpact;

  @Column({ type: 'enum', enum: NewsSentiment, nullable: true })
  sentiment: NewsSentiment | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  pair: string | null; // Par de divisas relacionado (EUR/USD, etc.)

  @Column({ type: 'timestamp' })
  @Index()
  publishedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  eventDate: Date; // Fecha del evento económico si aplica

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>; // Datos adicionales (actual, forecast, previous, etc.)

  @Column({ type: 'boolean', default: false })
  isProcessed: boolean; // Si ya fue procesado para análisis

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  relevanceScore: number; // Score de relevancia 0-100

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

