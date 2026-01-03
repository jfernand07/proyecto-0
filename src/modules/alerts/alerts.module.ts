import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alert } from '../../entities/alert.entity';
import { AlertsService } from './alerts.service';
import { TelegramService } from './telegram.service';
import { EmailService } from './email.service';
import { AlertsController } from './alerts.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Alert])],
  controllers: [AlertsController],
  providers: [AlertsService, TelegramService, EmailService],
  exports: [AlertsService],
})
export class AlertsModule {}

