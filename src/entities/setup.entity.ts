import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Timeframe } from './market-config.entity';

export enum TrendDirection {
  BULLISH = 'BULLISH',
  BEARISH = 'BEARISH',
  NEUTRAL = 'NEUTRAL',
}

export enum SetupStatus {
  VALID = 'VALID',
  INVALID = 'INVALID',
}

@Entity('setups')
export class Setup {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  pair: string;

  @Column({ type: 'enum', enum: Timeframe })
  timeframe: Timeframe;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  @Column({ type: 'enum', enum: TrendDirection })
  trendDirection: TrendDirection;

  @Column({ type: 'enum', enum: SetupStatus })
  status: SetupStatus;

  @Column({ type: 'boolean', default: false })
  isPullbackToEMA50: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  rsi: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  adx: number;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}

