import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CareGuidanceService } from './care-guidance.service';
import {
  CreateCareProtocolDto,
  CreateFoodTypeDto,
  CreateLifeStageDto,
} from './dto/care-guidance.dto';

// Sem telas no MVP: o admin mantém estes itens pelo Swagger. Todos exigem source_reference.
@ApiTags('catalog')
@ApiBearerAuth()
@Roles('admin')
@Controller()
export class CareGuidanceController {
  constructor(private readonly guidance: CareGuidanceService) {}

  @Get('life-stages')
  @ApiQuery({ name: 'speciesId', required: false })
  @ApiOperation({ summary: 'Estágios de vida da clínica' })
  listLifeStages(@CurrentUser() user: AuthUser, @Query('speciesId') speciesId?: string) {
    return this.guidance.listLifeStages(
      requireClinicId(user),
      speciesId ? Number(speciesId) : undefined,
    );
  }

  @Post('life-stages')
  @ApiOperation({ summary: 'Cadastra um estágio de vida (exige fonte)' })
  createLifeStage(@CurrentUser() user: AuthUser, @Body() dto: CreateLifeStageDto) {
    return this.guidance.createLifeStage(requireClinicId(user), dto);
  }

  @Get('care-protocols')
  @ApiQuery({ name: 'speciesId', required: false })
  @ApiOperation({ summary: 'Protocolos da clínica' })
  listProtocols(@CurrentUser() user: AuthUser, @Query('speciesId') speciesId?: string) {
    return this.guidance.listProtocols(
      requireClinicId(user),
      speciesId ? Number(speciesId) : undefined,
    );
  }

  @Post('care-protocols')
  @ApiOperation({ summary: 'Cadastra um protocolo (exige fonte)' })
  createProtocol(@CurrentUser() user: AuthUser, @Body() dto: CreateCareProtocolDto) {
    return this.guidance.createProtocol(requireClinicId(user), dto);
  }

  @Delete('care-protocols/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove um protocolo (o histórico dos pets não muda)' })
  deleteProtocol(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.guidance.deleteProtocol(requireClinicId(user), id);
  }

  @Get('food-types')
  @ApiQuery({ name: 'speciesId', required: false })
  @ApiOperation({ summary: 'Tipos de ração da clínica' })
  listFoodTypes(@CurrentUser() user: AuthUser, @Query('speciesId') speciesId?: string) {
    return this.guidance.listFoodTypes(
      requireClinicId(user),
      speciesId ? Number(speciesId) : undefined,
    );
  }

  @Post('food-types')
  @ApiOperation({ summary: 'Cadastra um tipo de ração (nunca marca; exige fonte)' })
  createFoodType(@CurrentUser() user: AuthUser, @Body() dto: CreateFoodTypeDto) {
    return this.guidance.createFoodType(requireClinicId(user), dto);
  }

  @Delete('food-types/:id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Remove um tipo de ração' })
  deleteFoodType(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.guidance.deleteFoodType(requireClinicId(user), id);
  }
}
