/* eslint-disable prettier/prettier */
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('App route') // groups all routes in this controller under one heading in the UI
@Controller()
export class AppController {
  constructor(private readonly appService: AppService, private readonly prisma: PrismaService,) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  async health() {
    const userCount = await this.prisma.user.count();
    return { status: 'ok', userCount };
  }
}
