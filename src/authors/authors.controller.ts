import { Controller, Get, Post, Body, Patch, Param, Delete,
  ParseIntPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthorsService } from './authors.service.js';
import { CreateAuthorDto } from './dto/create-author.dto.js';
import { UpdateAuthorDto } from './dto/update-author.dto.js';

@ApiTags('Authors') @Controller('authors')
export class AuthorsController {
  constructor(private readonly authorsService: AuthorsService) {}

  @Post() create(@Body() dto: CreateAuthorDto) {
    return this.authorsService.create(dto);
  }

  @Get() findAll() {
    return this.authorsService.findAll();
  }

  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) {
    return this.authorsService.findOne(id);
  }

  @Patch(':id') update(@Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAuthorDto) {
    return this.authorsService.update(id, dto);
  }

  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) {
    return this.authorsService.remove(id);
  }
}