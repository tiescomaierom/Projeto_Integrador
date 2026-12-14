import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CreatePetDto } from './dto/create-pet.dto';
import { PetsService } from './pets.service';

// admin: pets da própria clínica. user (tutor): só os próprios pets, em leitura.
@ApiTags('pets')
@ApiBearerAuth()
@Roles('admin', 'user')
@Controller()
export class PetsController {
  constructor(private readonly petsService: PetsService) {}

  @Get('pets')
  @ApiQuery({ name: 'tutorId', required: false, description: 'Só para o admin' })
  @ApiOperation({ summary: 'Pets visíveis para o usuário logado' })
  list(@CurrentUser() user: AuthUser, @Query('tutorId') tutorId?: string) {
    return this.petsService.list(user, tutorId ? Number(tutorId) : undefined);
  }

  @Post('tutors/:tutorId/pets')
  @Roles('admin')
  @ApiOperation({ summary: 'Cadastra um pet para o tutor (wizard WF-12)' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('tutorId', ParseIntPipe) tutorId: number,
    @Body() dto: CreatePetDto,
  ) {
    return this.petsService.create(requireClinicId(user), tutorId, dto);
  }

  @Get('pets/:id')
  @ApiOperation({ summary: 'Dados do pet' })
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.petsService.findOne(user, id);
  }

  @Get('pets/:id/timeline')
  @ApiOperation({ summary: 'Linha do tempo: cuidados, pesagens e consultas' })
  timeline(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.petsService.timeline(user, id);
  }

  @Get('pets/:id/weights')
  @ApiOperation({ summary: 'Pesagens em ordem de data (gráfico)' })
  weights(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.petsService.listWeights(user, id);
  }

  @Get('pets/:id/upcoming-care')
  @ApiOperation({ summary: 'Próximos cuidados e status de vencimento' })
  upcomingCare(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.petsService.upcomingCare(user, id);
  }
}
