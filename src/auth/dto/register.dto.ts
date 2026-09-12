import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'rishabh@gmail.com',
    description: 'email of the user to register',
  })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'password',
    description: 'Minimum length of password should be 8',
  })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({
    example: 'Rishabh',
    description: 'name of the user',
  })
  @IsString()
  @IsNotEmpty()
  name!: string;
}
