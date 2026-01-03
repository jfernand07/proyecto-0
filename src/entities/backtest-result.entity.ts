import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';

export enum TradeDirection {
  BUY = 'BUY',
  SELL = 'SELL',
}

export enum TradeResult {
  WIN = 'WIN',
  LOSS = 'LOSS',
}

@Entity('backtest_results')
export class BacktestResult {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  pair: string;

  @Column({ type: 'timestamp' })
  entryTime: Date;

  @Column({ type: 'enum', enum: TradeDirection })
  direction: TradeDirection;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  entryPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  stopLoss: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  takeProfit: number;

  @Column({ type: 'timestamp', nullable: true })
  exitTime: Date;

  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  exitPrice: number;

  @Column({ type: 'enum', enum: TradeResult, nullable: true })
  result: TradeResult | null;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  pips: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  riskRewardRatio: number;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;
}

