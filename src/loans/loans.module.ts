import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Loan } from './entities/loan.entity.js';
import { LoansService } from './loans.service.js';
import { LoansController } from './loans.controller.js';
import { MailModule } from '../mail/mail.module.js';
import { RolesGuard } from '../common/roles.js';

@Module({
  imports: [TypeOrmModule.forFeature([Loan]), MailModule],
  controllers: [LoansController],
  providers: [LoansService, RolesGuard],
})
export class LoansModule {}