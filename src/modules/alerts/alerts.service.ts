import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Alert, AlertStatus, AlertChannel } from '../../entities/alert.entity';
import { Decision, DecisionType, TradeDirection } from '../../entities/decision.entity';
import { TelegramService } from './telegram.service';
import { EmailService } from './email.service';

@Injectable()
export class AlertsService {
  private readonly logger = new Logger(AlertsService.name);

  constructor(
    @InjectRepository(Alert)
    private alertRepository: Repository<Alert>,
    private telegramService: TelegramService,
    private emailService: EmailService,
  ) {}

  // HU-3.1: Generar alertas estructuradas
  async createAlertFromDecision(decision: Decision, channel: AlertChannel = AlertChannel.TELEGRAM): Promise<Alert> {
    const message = this.formatAlertMessage(decision);

    const alert = new Alert();
    alert.pair = decision.pair;
    alert.timestamp = decision.timestamp;
    alert.probability = decision.probability;
    alert.decisionType = decision.decisionType;
    alert.direction = decision.direction;
    alert.entryPrice = decision.entryPrice;
    alert.stopLoss = decision.stopLoss;
    alert.takeProfit = decision.takeProfit;
    alert.reasons = decision.reasons || [];
    alert.status = AlertStatus.PENDING;
    alert.channel = channel;
    alert.message = message;

    const savedAlert = await this.alertRepository.save(alert);

    // Send alert immediately
    await this.sendAlert(savedAlert);

    return savedAlert;
  }

  private formatAlertMessage(decision: Decision): string {
    const lines: string[] = [];

    lines.push(`🔔 ALERTA DE TRADING - ${decision.pair}`);
    lines.push(``);
    lines.push(`📊 Decisión: ${decision.decisionType}`);
    lines.push(`📈 Dirección: ${decision.direction}`);
    lines.push(`🎯 Probabilidad: ${decision.probability.toFixed(2)}%`);
    lines.push(``);

    if (decision.entryPrice) {
      lines.push(`💰 Precio Entrada: ${decision.entryPrice.toFixed(5)}`);
    }
    if (decision.stopLoss) {
      lines.push(`🛑 Stop Loss: ${decision.stopLoss.toFixed(5)}`);
    }
    if (decision.takeProfit) {
      lines.push(`🎯 Take Profit: ${decision.takeProfit.toFixed(5)}`);
      
      if (decision.entryPrice && decision.stopLoss) {
        const risk = Math.abs(Number(decision.entryPrice) - Number(decision.stopLoss));
        const reward = Math.abs(Number(decision.takeProfit) - Number(decision.entryPrice));
        const rr = risk > 0 ? (reward / risk).toFixed(2) : 'N/A';
        lines.push(`📐 Risk/Reward: 1:${rr}`);
      }
    }

    lines.push(``);
    lines.push(`📝 Razones:`);
    decision.reasons.forEach((reason, index) => {
      lines.push(`${index + 1}. ${reason}`);
    });

    return lines.join('\n');
  }

  // HU-3.2: Canal de notificación
  async sendAlert(alert: Alert): Promise<void> {
    try {
      if (alert.channel === AlertChannel.TELEGRAM || alert.channel === AlertChannel.BOTH) {
        await this.telegramService.sendMessage(alert.message);
        this.logger.log(`Alert sent via Telegram: ${alert.id}`);
      }

      if (alert.channel === AlertChannel.EMAIL || alert.channel === AlertChannel.BOTH) {
        await this.emailService.sendEmail(
          `Trading Alert - ${alert.pair}`,
          alert.message,
        );
        this.logger.log(`Alert sent via Email: ${alert.id}`);
      }

      alert.status = AlertStatus.SENT;
      alert.sentAt = new Date();
      await this.alertRepository.save(alert);
    } catch (error) {
      this.logger.error(`Failed to send alert ${alert.id}: ${error.message}`);
      alert.status = AlertStatus.FAILED;
      await this.alertRepository.save(alert);
      throw error;
    }
  }

  async getAlerts(
    pair?: string,
    status?: AlertStatus,
    limit?: number,
  ): Promise<Alert[]> {
    const where: any = {};
    if (pair) {
      where.pair = pair;
    }
    if (status) {
      where.status = status;
    }

    const query = this.alertRepository.find({
      where,
      order: { timestamp: 'DESC' },
    });

    if (limit) {
      return (await query).slice(0, limit);
    }

    return await query;
  }
}

