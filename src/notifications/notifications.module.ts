import { Module } from '@nestjs/common';
import { ApiDownListener } from './listeners/api-down.listener';
import { NotificationGateway } from './notifications.gateway';
import { TestController } from './test.controller';

@Module({
  controllers: [TestController],
  providers: [NotificationGateway, ApiDownListener],
  exports: [NotificationGateway],
})
export class NotificationsModule {}
