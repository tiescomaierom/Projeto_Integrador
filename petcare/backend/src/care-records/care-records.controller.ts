import { Body, Controller, Param, ParseIntPipe, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { CareRecordsService } from './care-records.service';
import { CreateCareRecordDto } from './dto/create-care-record.dto';

@ApiTags('care-records')
@ApiBearerAuth()
@Roles('admin')
@Controller('pets/:petId/care-records')
export class CareRecordsController {
  constructor(private readonly careRecordsService: CareRecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Registra vacina, vermífugo ou antipulgas (WF-13 Preventivo)' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('petId', ParseIntPipe) petId: number,
    @Body() dto: CreateCareRecordDto,
  ) {
    return this.careRecordsService.create(user, petId, dto);
  }
}
