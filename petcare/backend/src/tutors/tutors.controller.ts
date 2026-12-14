import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CreateTutorDto } from './dto/create-tutor.dto';
import { UpdateTutorDto } from './dto/update-tutor.dto';
import { TutorsService } from './tutors.service';

@ApiTags('tutors')
@ApiBearerAuth()
@Roles('admin')
@Controller('tutors')
export class TutorsController {
  constructor(private readonly tutorsService: TutorsService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false, description: 'Nome, e-mail ou CPF' })
  @ApiOperation({ summary: 'Lista os tutores da clínica' })
  list(@CurrentUser() user: AuthUser, @Query('search') search?: string) {
    return this.tutorsService.list(requireClinicId(user), search);
  }

  @Post()
  @ApiOperation({ summary: 'Cadastra um tutor e devolve a senha provisória uma vez' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateTutorDto) {
    return this.tutorsService.create(requireClinicId(user), dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Tutor com seus pets (WF-11)' })
  findOne(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.tutorsService.findOne(requireClinicId(user), id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualiza dados e preferências de notificação do tutor' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTutorDto,
  ) {
    return this.tutorsService.update(requireClinicId(user), id, dto);
  }

  @Post(':id/reset-password')
  @ApiOperation({ summary: 'Gera nova senha provisória para o tutor' })
  resetPassword(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.tutorsService.resetPassword(requireClinicId(user), id);
  }
}
