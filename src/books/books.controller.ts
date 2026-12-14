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

  // Routes statiques (avant :id)
  @Get('trash') trash() { return this.booksService.trash(); }
  @Get('price-less-than-60') priceLessThan60() {
    return this.booksService.priceLessThan60();
  }
  @Get('price-max-65') priceMax65() {
    return this.booksService.priceMax65();
  }
  @Get('price-more-than-80') priceMoreThan80() {
    return this.booksService.priceMoreThan80();
  }
  @Get('stock-min-5') stockMin5() { return this.booksService.stockMin5(); }
  @Get('price-between-50-100') priceBetween() {
    return this.booksService.priceBetween50And100();
  }
  @Get('title-nest') titleLikeNest() {
    return this.booksService.titleLikeNest();
  }
  @Get('years-2020-2024') yearIn() {
    return this.booksService.yearIn2020Or2024();
  }
  @Get('year-not-2020') yearNot2020() {
    return this.booksService.yearNot2020();
  }
  @Get('out-of-stock') outOfStock() { return this.booksService.outOfStock(); }
  @Get('no-description') noDescription() {
    return this.booksService.noDescription();
  }
  @Get('count-in-stock') countInStock() {
    return this.booksService.countInStock();
  }
  @Get('selection') selection() { return this.booksService.selection(); }

  @Delete(':id/soft') softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.softDelete(id);
  }
  @Patch(':id/restore') restore(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.restore(id);
  }
  @Patch(':id/price') updatePrice(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.updatePrice(id, 90);
  }
  @Delete(':id/direct') deleteDirect(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.deleteDirect(id);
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