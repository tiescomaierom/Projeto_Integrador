import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CreateWeightRecordDto } from './dto/create-weight-record.dto';
import { WeightRecordsService } from './weight-records.service';

@ApiTags('weight-records')
@ApiBearerAuth()
@Roles('admin')
@Controller('pets/:petId/weight-records')
export class WeightRecordsController {
  constructor(private readonly weightRecordsService: WeightRecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Registra uma pesagem (WF-13 Pesagem)' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('petId', ParseIntPipe) petId: number,
    @Body() dto: CreateWeightRecordDto,
  ) {
    return this.weightRecordsService.create(user, petId, dto);
  }
}
