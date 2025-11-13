import { NotificationType, NotificationPriority } from '../notification.entity';

export class CreateNotificationDto {
  recipientId: string;
  recipientEmail?: string;
  recipientPhone?: string;
  type: NotificationType;
  subject: string;
  message: string;
  priority?: NotificationPriority;
  relatedEntityType?: string;
  relatedEntityId?: string;
  metadata?: Record<string, any>;
}
