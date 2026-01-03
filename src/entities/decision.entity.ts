import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Timeframe } from './market-config.entity';

export enum DecisionType {
  EXECUTE = 'EXECUTE',
  ALERT = 'ALERT',
  IGNORE = 'IGNORE',
}

export enum TradeDirection {
  BUY = 'BUY',
  SELL = 'SELL',
}

@Entity('decisions')
export class Decision {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  pair: string;

  @Column({ type: 'enum', enum: Timeframe })
  timeframe: Timeframe;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  probability: number; // 0-100%

  @Column({ type: 'enum', enum: DecisionType })
  decisionType: DecisionType;

  @Column({ type: 'enum', enum: TradeDirection })
  direction: TradeDirection;

  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  entryPrice: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  stopLoss: number | null;

  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  takeProfit: number | null;

  @Column({ type: 'json', nullable: true })
  factors: Record<string, any>; // Factores de probabilidad

  @Column({ type: 'json', nullable: true })
  reasons: string[]; // Razones de la decisión

  @CreateDateColumn()
  createdAt: Date;
}

