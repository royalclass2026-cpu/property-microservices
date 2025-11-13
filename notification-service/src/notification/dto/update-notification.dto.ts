import { NotificationStatus } from '../notification.entity';

export class UpdateNotificationDto {
  status?: NotificationStatus;
  errorMessage?: string;
  sentAt?: Date;
}
