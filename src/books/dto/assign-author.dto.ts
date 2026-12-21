import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';

export class AssignAuthorDto {
  @ApiProperty({ example: 1 })
  @IsInt() @IsPositive() authorId: number;
}