import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum Timeframe {
  H1 = 'H1',
  H4 = 'H4',
  D1 = 'D1',
}

export enum MarketType {
  FOREX = 'FOREX',
  STOCKS = 'STOCKS',
  CRYPTO = 'CRYPTO',
}

@Entity('market_config')
export class MarketConfig {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: MarketType, default: MarketType.FOREX })
  market: MarketType;

  @Column({ type: 'varchar', length: 20, default: 'EUR/USD' })
  pair: string;

  @Column({ type: 'enum', enum: Timeframe, default: Timeframe.H4 })
  timeframe: Timeframe;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 2.0 })
  riskPerTrade: number; // Percentage

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 1.5 })
  minRiskReward: number;

  @Column({ type: 'boolean', default: true })
  considerNews: boolean;

  @Column({ type: 'boolean', default: false })
  isLocked: boolean; // Cannot be changed after initial setup

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

