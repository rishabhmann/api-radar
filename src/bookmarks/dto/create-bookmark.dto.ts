import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateBookmarkDto {
  @ApiProperty({
    example: 'Api ID',
    description: 'Api ID for creating bookmark',
  })
  @IsString()
  @IsNotEmpty()
  apiId!: string;
}
