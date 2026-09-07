import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ApisModule } from './apis/apis.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { BookmarksModule } from './bookmarks/bookmarks.module';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
// import { MonitoringModule } from './monitoring/monitoring.module';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bullmq';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { NotificationsModule } from './notifications/notifications.module';
@Module({
  imports: [
    ScheduleModule.forRoot(), // 👈 enables @Cron() decorators anywhere in the app
    BullModule.forRootAsync({
      useFactory: () => ({
        connection: {
          url: process.env.REDIS_URL,
          tls: process.env.REDIS_URL?.startsWith('rediss://') ? {} : undefined,
          maxRetriesPerRequest: null,
        },
      }),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => ({
        stores: [createKeyv(process.env.REDIS_URL)],
        ttl: 60 * 1000, // 60 seconds, in milliseconds
      }),
    }),
    EventEmitterModule.forRoot(), // 👈 enables emit/@OnEvent app-wide
    PrismaModule,
    ApisModule,
    UsersModule,
    AuthModule,
    BookmarksModule,
    NotificationsModule,
    // MonitoringModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
