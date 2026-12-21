import { Controller, Post, Get, Body, Req, HttpCode,
  UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service.js';
import { CredentialsDto } from './auth.dto.js';

@ApiTags('Authentication') @Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Post('register') register(@Body() dto: CredentialsDto) {
    return this.service.register(dto);
  }

  @Post('login') @HttpCode(200) login(@Body() dto: CredentialsDto) {
    return this.service.login(dto);
  }

  @Get('me') @ApiBearerAuth() @UseGuards(AuthGuard('jwt'))
  me(@Req() req: any) { return req.user; }
}