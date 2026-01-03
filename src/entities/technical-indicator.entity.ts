import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Timeframe } from './market-config.entity';

@Entity('technical_indicators')
@Index(['pair', 'timeframe', 'timestamp'], { unique: true })
export class TechnicalIndicator {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  pair: string;

  @Column({ type: 'enum', enum: Timeframe })
  timeframe: Timeframe;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  // EMA indicators
  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  ema50: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  ema200: number | null;

  // RSI
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  rsi14: number | null;

  // ADX
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  adx14: number | null;

  // ATR
  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  atr14: number | null;

  @CreateDateColumn()
  createdAt: Date;
}

