import { Controller, Get, Query } from '@nestjs/common';
import { AlertsService } from './alerts.service';
import { AlertStatus } from '../../entities/alert.entity';

@Controller('alerts')
export class AlertsController {
  constructor(private readonly alertsService: AlertsService) {}

  @Get()
  async getAlerts(
    @Query('pair') pair?: string,
    @Query('status') status?: AlertStatus,
    @Query('limit') limit?: number,
  ) {
    return await this.alertsService.getAlerts(pair, status, limit ? parseInt(limit.toString()) : undefined);
  }
}

