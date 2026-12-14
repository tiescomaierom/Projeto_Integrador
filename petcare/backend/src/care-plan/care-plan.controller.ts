import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CarePlanService } from './care-plan.service';

@ApiTags('care-plan')
@ApiBearerAuth()
@Roles('admin', 'user')
@Controller('pets/:petId/care-plan')
export class CarePlanController {
  constructor(private readonly carePlanService: CarePlanService) {}

  @Get()
  @ApiOperation({ summary: 'Plano de Cuidados do pet (admin da clínica ou tutor dono)' })
  getPlan(@CurrentUser() user: AuthUser, @Param('petId', ParseIntPipe) petId: number) {
    return this.carePlanService.getPlan(user, petId);
  }
}
