import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsUUID } from 'class-validator';

export class AssignCategoriesDto {
  @ApiProperty({ type: [String],
    example: ['3f2b8c1e-5d4a-4e7b-9a1c-2b6d8f0e4a11'] })
  @IsArray() @IsUUID('all', { each: true }) ids: string[];
}