import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
  Request,
} from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import { CreateBookmarkDto } from './dto/create-bookmark.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import type { RequestWithUser } from '../auth/types/request-with-user.type';

@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Request() req: RequestWithUser,
    @Body() dto: CreateBookmarkDto,
  ) {
    return await this.bookmarksService.create(req.user.id, dto.apiId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async findAllByUserId(@Request() req: RequestWithUser) {
    return await this.bookmarksService.findAllByUserId(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':apiId')
  async remove(@Request() req: RequestWithUser, @Param('apiId') apiId: string) {
    return await this.bookmarksService.remove(req.user.id, apiId);
  }
}
