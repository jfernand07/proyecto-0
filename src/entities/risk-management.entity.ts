import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('risk_management')
export class RiskManagement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 2.0 })
  riskPercentPerTrade: number; // Percentage per trade

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 5.0 })
  maxDailyDrawdown: number; // Percentage

  @Column({ type: 'int', default: 3 })
  maxDailyTrades: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  maxPositionSize: number; // Maximum position size in base currency

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

