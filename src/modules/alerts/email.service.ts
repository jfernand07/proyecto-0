import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private configService: ConfigService) {
    const smtpHost = this.configService.get<string>('SMTP_HOST');
    const smtpPort = this.configService.get<number>('SMTP_PORT') || 587;
    const smtpUser = this.configService.get<string>('SMTP_USER');
    const smtpPass = this.configService.get<string>('SMTP_PASS');

    if (smtpHost && smtpUser && smtpPass) {
      this.transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });
    } else {
      this.logger.warn('SMTP configuration not provided. Email service disabled.');
    }
  }

  async sendEmail(subject: string, text: string, html?: string): Promise<void> {
    if (!this.transporter) {
      this.logger.warn('Email transporter not configured. Skipping email.');
      return;
    }

    const smtpUser = this.configService.get<string>('SMTP_USER');
    if (!smtpUser) {
      this.logger.warn('SMTP user not configured. Skipping email.');
      return;
    }

    try {
      await this.transporter.sendMail({
        from: smtpUser,
        to: smtpUser, // Send to same address (can be configured)
        subject,
        text,
        html: html || text.replace(/\n/g, '<br>'),
      });

      this.logger.log('Email sent successfully');
    } catch (error) {
      this.logger.error(`Failed to send email: ${error.message}`);
      throw error;
    }
  }
}

