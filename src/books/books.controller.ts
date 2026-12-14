import { Controller, Get, Post, Patch, Delete, Param,
  Body, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
@ApiTags('Books') @Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}
  @Post() @ApiOperation({ summary: 'Creer un livre' })
  @ApiResponse({ status: 201 }) @ApiResponse({ status: 409 })
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }
  @Get() findAll() { return this.booksService.findAll(); }
  @Get('trash') trash() { return this.booksService.trash(); }
  @Delete(':id/soft') softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.softDelete(id);
  }
  @Patch(':id/restore') restore(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.restore(id);
  }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.findOne(id);
  }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBookDto) { return this.booksService.update(id,dto); }
  @Delete(':id') remove(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.remove(id);
  }
}