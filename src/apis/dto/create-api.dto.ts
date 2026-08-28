import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
} from 'class-validator';
import { AuthType } from '../../../generated/prisma/client';

export class CreateApiDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  description!: string;

  @IsString()
  @IsNotEmpty()
  category!: string;

  @IsUrl()
  @IsNotEmpty()
  link!: string;

  @IsEnum(AuthType)
  @IsOptional()
  authType?: AuthType;

  @IsBoolean()
  @IsOptional()
  isHttps?: boolean;
}
