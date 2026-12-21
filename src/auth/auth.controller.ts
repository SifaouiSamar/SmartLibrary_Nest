import { Controller, Post, Get, Body, Req, HttpCode,
  UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service.js';
import { CredentialsDto, ForgotPasswordDto,
  ResetPasswordDto } from './auth.dto.js';

@ApiTags('Authentication') @Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Post('register') register(@Body() dto: CredentialsDto) {
    return this.service.register(dto);
  }

  @Post('login') @HttpCode(200) login(@Body() dto: CredentialsDto) {
    return this.service.login(dto);
  }

  @Post('forgot-password') @HttpCode(200)
  forgot(@Body() dto: ForgotPasswordDto) {
    return this.service.forgot(dto.email);
  }

  @Post('reset-password') @HttpCode(200)
  reset(@Body() dto: ResetPasswordDto) {
    return this.service.reset(dto.token, dto.password);
  }

  @Get('me') @ApiBearerAuth() @UseGuards(AuthGuard('jwt'))
  me(@Req() req: any) { return req.user; }
}