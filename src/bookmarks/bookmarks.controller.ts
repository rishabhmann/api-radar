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
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiResponse,
} from '@nestjs/swagger';

@ApiTags('Bookmarks') // groups all routes in this controller under one heading in the  Swagger UI
@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @ApiOperation({ summary: 'Create bookmark (public)' })
  @ApiBearerAuth() // 👈 marks this route as needing the Authorize token
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Please login with valid credentials',
  })
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @Request() req: RequestWithUser,
    @Body() dto: CreateBookmarkDto,
  ) {
    return await this.bookmarksService.create(req.user.id, dto.apiId);
  }

  @ApiOperation({ summary: 'Get all bookmarks for logged-in user (public)' })
  @ApiBearerAuth() // 👈 marks this route as needing the Authorize token
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Please login with valid credentials',
  })
  @UseGuards(JwtAuthGuard)
  @Get()
  async findAllByUserId(@Request() req: RequestWithUser) {
    return await this.bookmarksService.findAllByUserId(req.user.id);
  }

  @ApiOperation({ summary: 'Delete bookmark (public)' })
  @ApiBearerAuth() // 👈 marks this route as needing the Authorize token
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Please login with valid credentials',
  })
  @UseGuards(JwtAuthGuard)
  @Delete(':apiId')
  async remove(@Request() req: RequestWithUser, @Param('apiId') apiId: string) {
    return await this.bookmarksService.remove(req.user.id, apiId);
  }
}
