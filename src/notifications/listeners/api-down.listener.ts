import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationGateway } from '../notifications.gateway';
import { ApiDownEvent } from '../../monitoring/events/api-down.event';

@Injectable()
export class ApiDownListener {
  private readonly logger = new Logger(ApiDownListener.name);

  constructor(
    private prisma: PrismaService,
    private gateway: NotificationGateway,
  ) {}

  @OnEvent('api.down')
  async handleApiDown(event: ApiDownEvent) {
    const { apiId, apiName } = event;
    const bookmarks = await this.prisma.bookmark.findMany({
      where: { apiId },
      select: { userId: true },
    });

    if (bookmarks.length === 0) return;

    const userIds = bookmarks.map((b) => b.userId);
    this.gateway.notifyApiDown(userIds, apiName, apiId);
    this.logger.log(`Notified ${userIds.length} user(s): ${apiName} went down`);
  }
}
