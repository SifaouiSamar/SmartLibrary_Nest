import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, MaxLength } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Informatique' })
  @IsString() @IsNotEmpty() @MaxLength(255) name: string;
}