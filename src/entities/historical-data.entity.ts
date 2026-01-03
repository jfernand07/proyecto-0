import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Timeframe } from './market-config.entity';

@Entity('historical_data')
@Index(['pair', 'timeframe', 'timestamp'], { unique: true })
export class HistoricalData {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  pair: string;

  @Column({ type: 'enum', enum: Timeframe })
  timeframe: Timeframe;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  open: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  high: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  low: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  close: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  volume: number | null;

  @Column({ type: 'decimal', precision: 10, scale: 5, nullable: true })
  spread: number | null;

  @CreateDateColumn()
  createdAt: Date;
}

