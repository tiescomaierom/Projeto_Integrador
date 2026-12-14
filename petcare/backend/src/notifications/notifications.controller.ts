import { Controller, Get, Param, ParseIntPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthUser } from '../common/auth/auth-user';
import { CurrentUser, Roles } from '../common/auth/auth.decorators';
import { NotificationsService } from './notifications.service';

// Só o tutor recebe notificações (o admin não recebe)
@ApiTags('notifications')
@ApiBearerAuth()
@Roles('user')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'Notificações do tutor logado' })
  list(@CurrentUser() user: AuthUser) {
    return this.notificationsService.listMine(user);
  }

  // Marcar como lida não altera dado clínico, por isso o tutor pode
  @Patch(':id/read')
  @ApiOperation({ summary: 'Marca uma notificação como lida' })
  markAsRead(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return this.notificationsService.markAsRead(user, id);
  }
}
