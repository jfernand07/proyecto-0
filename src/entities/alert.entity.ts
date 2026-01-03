import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { DecisionType, TradeDirection } from './decision.entity';

export enum AlertStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

export enum AlertChannel {
  TELEGRAM = 'TELEGRAM',
  EMAIL = 'EMAIL',
  BOTH = 'BOTH',
}

@Entity('alerts')
export class Alert {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 20 })
  pair: string;

  @Column({ type: 'timestamp' })
  @Index()
  timestamp: Date;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  probability: number;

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

  @Column({ type: 'json' })
  reasons: string[];

  @Column({ type: 'enum', enum: AlertStatus, default: AlertStatus.PENDING })
  status: AlertStatus;

  @Column({ type: 'enum', enum: AlertChannel, default: AlertChannel.TELEGRAM })
  channel: AlertChannel;

  @Column({ type: 'text', nullable: true })
  message: string;

  @Column({ type: 'timestamp', nullable: true })
  sentAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}

