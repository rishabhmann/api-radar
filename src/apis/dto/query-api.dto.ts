/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsOptional, IsString, IsInt, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { AuthType } from '../../../generated/prisma/client';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryApiDto {
  @ApiPropertyOptional({ example: 'Weather' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: 'OpenWeatherMap', description: 'can search using name or description' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: AuthType.API_KEY })
  @IsOptional()
  @IsEnum(AuthType)
  authType?: AuthType;

  @ApiPropertyOptional({ example: '2', description: 'default page is 1 and minimum is 1' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiPropertyOptional({ example: '3', description: 'default limit is 20 and minimum is 1' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 20;
}