import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { AuthType } from '../../../generated/prisma/client';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateApiDto {
  @ApiProperty({ example: 'OpenWeatherMap', description: 'Name of the API' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'Weather data for any location' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiProperty({ example: 'Weather' })
  @IsString()
  @IsNotEmpty()
  category!: string;

  @ApiProperty({ example: 'https://openweathermap.org/api' })
  @IsUrl()
  @IsNotEmpty()
  link!: string;

  @ApiPropertyOptional({ enum: AuthType, example: AuthType.API_KEY })
  @IsEnum(AuthType)
  @IsOptional()
  authType?: AuthType;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  isHttps?: boolean;
}
