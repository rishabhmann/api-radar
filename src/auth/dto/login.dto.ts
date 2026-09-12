import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'rishabh@gmail.com',
    description: 'email of the user',
  })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'password',
    description: 'password of an user',
  })
  @IsNotEmpty()
  @IsString()
  password!: string;
}
