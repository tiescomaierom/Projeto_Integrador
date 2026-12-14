import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import { AlertsService } from '../alerts/alerts.service';
import { Roles } from '../common/auth/auth.decorators';
import { DevService } from './dev.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { CreateClinicDto } from './dto/create-clinic.dto';
import { RunAlertsQueryDto } from './dto/run-alerts-query.dto';

class SetClinicActiveDto {
  @ApiProperty()
  @IsBoolean()
  isActive!: boolean;
}

// O dev opera a plataforma pelo Swagger. Não acessa pets nem registros clínicos.
@ApiTags('dev')
@ApiBearerAuth()
@Roles('dev')
@Controller('dev')
export class DevController {
  constructor(
    private readonly devService: DevService,
    private readonly alertsService: AlertsService,
  ) {}

  @Get('clinics')
  @ApiOperation({ summary: 'Lista as clínicas' })
  listClinics() {
    return this.devService.listClinics();
  }

  @Post('clinics')
  @ApiOperation({ summary: 'Cria uma clínica' })
  createClinic(@Body() dto: CreateClinicDto) {
    return this.devService.createClinic(dto);
  }

  @Patch('clinics/:clinicId/active')
  @ApiOperation({ summary: 'Ativa ou desativa uma clínica (nunca exclui)' })
  setClinicActive(
    @Param('clinicId', ParseIntPipe) clinicId: number,
    @Body() dto: SetClinicActiveDto,
  ) {
    return this.devService.setClinicActive(clinicId, dto.isActive);
  }

  @Post('clinics/:clinicId/admins')
  @ApiOperation({ summary: 'Cria um admin da clínica e devolve a senha provisória uma vez' })
  createAdmin(@Param('clinicId', ParseIntPipe) clinicId: number, @Body() dto: CreateAdminDto) {
    return this.devService.createAdmin(clinicId, dto);
  }

  @Post('admins/:userId/reset-password')
  @ApiOperation({ summary: 'Gera nova senha provisória para um admin' })
  resetAdminPassword(@Param('userId', ParseIntPipe) userId: number) {
    return this.devService.resetAdminPassword(userId);
  }

  @Post('alerts/run')
  @ApiOperation({ summary: 'Roda o job de alertas na hora (demonstração). Idempotente.' })
  runAlerts(@Query() query: RunAlertsQueryDto) {
    return this.alertsService.run(query.asOf, query.clinicId);
  }

  @Get('overview')
  @ApiOperation({ summary: 'Contagens da plataforma (sem dados clínicos)' })
  overview() {
    return this.devService.overview();
  }
}
