import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthUser } from '../common/auth/auth-user';
import { AllowPendingPassword, CurrentUser, Public } from '../common/auth/auth.decorators';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { LoginDto } from './dto/login.dto';
import { LoginThrottlerGuard } from './login-throttler.guard';

const FIVE_PER_MINUTE = { default: { limit: 5, ttl: 60_000 } };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  @UseGuards(LoginThrottlerGuard)
  @Throttle(FIVE_PER_MINUTE)
  @ApiOperation({ summary: 'Login por e-mail ou CPF. Sem clinicSlug, só o dev entra.' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @AllowPendingPassword()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Dados do usuário logado' })
  me(@CurrentUser() user: AuthUser) {
    return this.authService.getProfile(user);
  }

  @Post('change-password')
  @HttpCode(200)
  @AllowPendingPassword()
  @UseGuards(LoginThrottlerGuard)
  @Throttle(FIVE_PER_MINUTE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Troca a própria senha e devolve um novo token' })
  changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(user, dto);
  }
}
