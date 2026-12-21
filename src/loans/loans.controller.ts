import { Controller, Post, Patch, Body, Param, ParseIntPipe, Req,
  UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { LoansService } from './loans.service.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { Roles, RolesGuard } from '../common/roles.js';
import { UserRole } from '../users/entities/user.entity.js';

@ApiTags('Loans') @Controller('loans')
export class LoansController {
  constructor(private readonly service: LoansService) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.STUDENT)
  borrow(@Req() req: any, @Body() dto: CreateLoanDto) {
    return this.service.borrow(req.user.id, dto.bookId);
  }

  @Patch(':id/return')
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.STUDENT)
  giveBack(@Req() req: any, @Param('id', ParseIntPipe) id: number) {
    return this.service.giveBack(req.user.id, id);
  }
}