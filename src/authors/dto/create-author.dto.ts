import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEmail, MaxLength } from 'class-validator';

export class CreateAuthorDto {
  @ApiProperty({ example: 'Robert Martin' })
  @IsString() @IsNotEmpty() @MaxLength(255) name: string;

  @ApiProperty({ example: 'robert@example.com' })
  @IsEmail() @MaxLength(255) email: string;
}