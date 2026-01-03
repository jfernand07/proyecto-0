import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

export enum TradeStatus {
  PENDING = 'PENDING',
  OPEN = 'OPEN',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum TradeDirection {
  BUY = 'BUY',
  SELL = 'SELL',
}

export enum TradeResult {
  WIN = 'WIN',
  LOSS = 'LOSS',
  BREAKEVEN = 'BREAKEVEN',
}

@Entity('trades')
export class Trade {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  @Index()
  pair: string;

  @Column({ type: 'enum', enum: TradeDirection })
  direction: TradeDirection;

  @Column({ type: 'enum', enum: TradeStatus, default: TradeStatus.PENDING })
  status: TradeStatus;

  @Column({ type: 'timestamp' })
  @Index()
  entryTime: Date;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  entryPrice: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  stopLoss: number;

  @Column({ type: 'decimal', precision: 15, scale: 5 })
  takeProfit: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  lotSize: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  riskAmount: number; // Amount at risk in account currency

  @Column({ type: 'timestamp', nullable: true })
  exitTime: Date;

  @Column({ type: 'decimal', precision: 15, scale: 5, nullable: true })
  exitPrice: number;

  @Column({ type: 'enum', enum: TradeResult, nullable: true })
  result: TradeResult;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  pips: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  profit: number; // Profit/loss in account currency

  @Column({ type: 'varchar', length: 100, nullable: true })
  brokerOrderId: string;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

