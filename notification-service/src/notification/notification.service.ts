import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import {
  Notification,
  NotificationStatus,
  NotificationType,
  NotificationPriority,
} from './notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const notification = this.notificationRepository.create(createNotificationDto);
    const saved = await this.notificationRepository.save(notification);

    // Trigger async sending (in a real implementation, this would use a queue)
    this.sendNotification(saved.id).catch((error) => {
      this.logger.error(`Failed to send notification ${saved.id}:`, error);
    });

    return saved;
  }

  async sendNotification(id: string): Promise<Notification> {
    const notification = await this.findOne(id);

    if (notification.status !== NotificationStatus.PENDING) {
      this.logger.warn(`Notification ${id} is not in pending status`);
      return notification;
    }

    try {
      // Simulate sending based on type
      switch (notification.type) {
        case NotificationType.EMAIL:
          await this.sendEmail(notification);
          break;
        case NotificationType.SMS:
          await this.sendSMS(notification);
          break;
        case NotificationType.PUSH:
          await this.sendPushNotification(notification);
          break;
        case NotificationType.IN_APP:
          // In-app notifications are just stored in DB
          break;
      }

      notification.status = NotificationStatus.SENT;
      notification.sentAt = new Date();
      this.logger.log(`Notification ${id} sent successfully`);
    } catch (error) {
      notification.status = NotificationStatus.FAILED;
      notification.errorMessage = error.message;
      notification.retryCount += 1;
      this.logger.error(`Failed to send notification ${id}:`, error);
    }

    return await this.notificationRepository.save(notification);
  }

  private async sendEmail(notification: Notification): Promise<void> {
    // Placeholder for email sending logic
    // In production, integrate with services like SendGrid, AWS SES, etc.
    this.logger.log(`Sending email to ${notification.recipientEmail}: ${notification.subject}`);

    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 100));

    if (!notification.recipientEmail) {
      throw new Error('Recipient email is required for email notifications');
    }
  }

  private async sendSMS(notification: Notification): Promise<void> {
    // Placeholder for SMS sending logic
    // In production, integrate with services like Twilio, AWS SNS, etc.
    this.logger.log(`Sending SMS to ${notification.recipientPhone}: ${notification.message}`);

    await new Promise((resolve) => setTimeout(resolve, 100));

    if (!notification.recipientPhone) {
      throw new Error('Recipient phone is required for SMS notifications');
    }
  }

  private async sendPushNotification(notification: Notification): Promise<void> {
    // Placeholder for push notification logic
    // In production, integrate with services like Firebase Cloud Messaging, OneSignal, etc.
    this.logger.log(`Sending push notification to ${notification.recipientId}: ${notification.message}`);

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  async findAll(): Promise<Notification[]> {
    return await this.notificationRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Notification> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }
    return notification;
  }

  async findByRecipient(recipientId: string): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { recipientId },
      order: { createdAt: 'DESC' },
    });
  }

  async findByStatus(status: NotificationStatus): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { status },
      order: { createdAt: 'DESC' },
    });
  }

  async findByType(type: NotificationType): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: { type },
      order: { createdAt: 'DESC' },
    });
  }

  async findPending(): Promise<Notification[]> {
    return await this.findByStatus(NotificationStatus.PENDING);
  }

  async findByRelatedEntity(entityType: string, entityId: string): Promise<Notification[]> {
    return await this.notificationRepository.find({
      where: {
        relatedEntityType: entityType,
        relatedEntityId: entityId,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, updateNotificationDto: UpdateNotificationDto): Promise<Notification> {
    const notification = await this.findOne(id);
    Object.assign(notification, updateNotificationDto);
    return await this.notificationRepository.save(notification);
  }

  async markAsRead(id: string): Promise<Notification> {
    const notification = await this.findOne(id);
    notification.status = NotificationStatus.DELIVERED;
    return await this.notificationRepository.save(notification);
  }

  async retryFailed(id: string): Promise<Notification> {
    const notification = await this.findOne(id);

    if (notification.status !== NotificationStatus.FAILED) {
      throw new Error('Can only retry failed notifications');
    }

    notification.status = NotificationStatus.PENDING;
    notification.errorMessage = null;
    await this.notificationRepository.save(notification);

    return await this.sendNotification(id);
  }

  async retryAllFailed(): Promise<number> {
    const failedNotifications = await this.findByStatus(NotificationStatus.FAILED);

    let retried = 0;
    for (const notification of failedNotifications) {
      if (notification.retryCount < 3) {
        await this.retryFailed(notification.id);
        retried++;
      }
    }

    return retried;
  }

  async remove(id: string): Promise<void> {
    const notification = await this.findOne(id);
    await this.notificationRepository.remove(notification);
  }

  async bulkCreate(createNotificationDtos: CreateNotificationDto[]): Promise<Notification[]> {
    const notifications = createNotificationDtos.map((dto) =>
      this.notificationRepository.create(dto),
    );
    const saved = await this.notificationRepository.save(notifications);

    // Trigger async sending for all notifications
    saved.forEach((notification) => {
      this.sendNotification(notification.id).catch((error) => {
        this.logger.error(`Failed to send notification ${notification.id}:`, error);
      });
    });

    return saved;
  }

  async getStatistics(): Promise<any> {
    const total = await this.notificationRepository.count();
    const sent = await this.notificationRepository.count({
      where: { status: NotificationStatus.SENT },
    });
    const pending = await this.notificationRepository.count({
      where: { status: NotificationStatus.PENDING },
    });
    const failed = await this.notificationRepository.count({
      where: { status: NotificationStatus.FAILED },
    });
    const delivered = await this.notificationRepository.count({
      where: { status: NotificationStatus.DELIVERED },
    });

    return {
      total,
      sent,
      pending,
      failed,
      delivered,
    };
  }
}
