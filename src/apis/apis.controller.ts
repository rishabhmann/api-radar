import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApisService } from './apis.service';
import { CreateApiDto } from './dto/create-api.dto';
import { UpdateApiDto } from './dto/update-api.dto';
import { QueryApiDto } from './dto/query-api.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';
import { Roles } from '../auth/decorators/roles/roles.decorator';
import { Role } from '../../generated/prisma/client';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('APIs ') // groups all routes in this controller under one heading in the  Swagger UI
@Controller('apis')
export class ApisController {
  constructor(private readonly apisService: ApisService) {}

  @ApiOperation({ summary: 'Create API (admin)' })
  @ApiBearerAuth() // 👈 marks this route as needing the Authorize token
  @ApiResponse({
    status: 403,
    description: 'Forbidden — admin role required',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() createApiDto: CreateApiDto) {
    return this.apisService.create(createApiDto);
  }

  @ApiOperation({ summary: 'Browse all API (public)' })
  @Get()
  findAll(@Query() query: QueryApiDto) {
    return this.apisService.findAll(query);
  }

  @ApiOperation({ summary: 'Browse API through id (public)' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.apisService.findOne(id);
  }

  @ApiOperation({ summary: 'Update API (admin)' })
  @ApiBearerAuth() // 👈 marks this route as needing the Authorize token
  @ApiResponse({
    status: 403,
    description: 'Forbidden — admin role required',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateApiDto: UpdateApiDto) {
    return this.apisService.update(id, updateApiDto);
  }

  @ApiOperation({ summary: 'Delete API (admin)' })
  @ApiBearerAuth() // 👈 marks this route as needing the Authorize token
  @ApiResponse({
    status: 403,
    description: 'Forbidden — admin role required',
  })
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.apisService.remove(id);
  }
}
