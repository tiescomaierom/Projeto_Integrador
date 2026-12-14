import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthUser, requireClinicId } from '../common/auth/auth-user';
import { ClockService } from '../common/clock/clock.service';
import { Notification } from '../database/entities/notification.entity';

export interface NotificationView {
  id: number;
  petId: number;
  kind: Notification['kind'];
  title: string;
  message: string;
  dueOn: string | null;
  read: boolean;
}

const toView = (notification: Notification): NotificationView => ({
  id: notification.id,
  petId: notification.petId,
  kind: notification.kind,
  title: notification.title,
  message: notification.message,
  dueOn: notification.dueOn,
  read: notification.readAt !== null,
});

@Injectable()
export class NotificationsService {
  constructor(
    private readonly clock: ClockService,
    @InjectRepository(Notification) private readonly notifications: Repository<Notification>,
  ) {}

  // Só as notificações do próprio tutor, na clínica do token
  async listMine(user: AuthUser): Promise<NotificationView[]> {
    const notifications = await this.notifications.find({
      where: { clinicId: requireClinicId(user), userId: user.id },
      order: { id: 'DESC' },
      take: 50,
    });
    return notifications.map(toView);
  }

  async markAsRead(user: AuthUser, id: number): Promise<NotificationView> {
    const notification = await this.notifications.findOneBy({
      id,
      clinicId: requireClinicId(user),
      userId: user.id,
    });
    if (!notification) {
      throw new NotFoundException('Notificação não encontrada.');
    }
    if (!notification.readAt) {
      notification.readAt = this.clock.now();
      await this.notifications.save(notification);
    }
    return toView(notification);
  }
}
