import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { NotificationStatus, NotificationType } from './notification.entity';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createNotificationDto: CreateNotificationDto) {
    return this.notificationService.create(createNotificationDto);
  }

  @Post('bulk')
  @HttpCode(HttpStatus.CREATED)
  bulkCreate(@Body() createNotificationDtos: CreateNotificationDto[]) {
    return this.notificationService.bulkCreate(createNotificationDtos);
  }

  @Get()
  findAll() {
    return this.notificationService.findAll();
  }

  @Get('statistics')
  getStatistics() {
    return this.notificationService.getStatistics();
  }

  @Get('pending')
  findPending() {
    return this.notificationService.findPending();
  }

  @Get('status/:status')
  findByStatus(@Param('status') status: NotificationStatus) {
    return this.notificationService.findByStatus(status);
  }

  @Get('type/:type')
  findByType(@Param('type') type: NotificationType) {
    return this.notificationService.findByType(type);
  }

  @Get('recipient/:recipientId')
  findByRecipient(@Param('recipientId') recipientId: string) {
    return this.notificationService.findByRecipient(recipientId);
  }

  @Get('entity/:entityType/:entityId')
  findByRelatedEntity(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
  ) {
    return this.notificationService.findByRelatedEntity(entityType, entityId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.notificationService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    return this.notificationService.update(id, updateNotificationDto);
  }

  @Patch(':id/read')
  markAsRead(@Param('id') id: string) {
    return this.notificationService.markAsRead(id);
  }

  @Post(':id/send')
  sendNotification(@Param('id') id: string) {
    return this.notificationService.sendNotification(id);
  }

  @Post(':id/retry')
  retry(@Param('id') id: string) {
    return this.notificationService.retryFailed(id);
  }

  @Post('retry-all-failed')
  retryAllFailed() {
    return this.notificationService.retryAllFailed();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.notificationService.remove(id);
  }
}
