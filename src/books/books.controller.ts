import { Controller, Get, Post, Patch, Delete, Param,
  Body, ParseIntPipe, Query, Version, UseInterceptors, UploadedFile,
  UploadedFiles, ParseFilePipe, FileTypeValidator, MaxFileSizeValidator,
  BadRequestException }
  from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody }
  from '@nestjs/swagger';
import { BooksService } from './books.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { SearchBookDto } from './dto/search-book.dto.js';
import { AssignAuthorDto } from './dto/assign-author.dto.js';
import { AssignCategoriesDto } from './dto/assign-categories.dto.js';
@ApiTags('Books') @Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}
  @Post() @ApiOperation({ summary: 'Creer un livre' })
  @ApiResponse({ status: 201 }) @ApiResponse({ status: 409 })
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }
  @Get() findAll() { return this.booksService.findAll(); }
  @Get() @Version('2') findAllV2(@Query() dto: SearchBookDto) {
    return this.booksService.search(dto);
  }

  // Routes statiques (avant :id)
  @Get('search') search(@Query() dto: SearchBookDto) {
    return this.booksService.search(dto);
  }
  @Get('trash') trash() { return this.booksService.trash(); }
  @Get('price-less-than-60') priceLessThan60() {
    return this.booksService.priceLessThan60();
  }
  @Get('price-between-50-100') priceBetween() {
    return this.booksService.priceBetween50And100();
  }
  @Get('title-nest') titleLikeNest() {
    return this.booksService.titleLikeNest();
  }
  @Get('count-in-stock') countInStock() {
    return this.booksService.countInStock();
  }
  @Get('selection') selection() { return this.booksService.selection(); }
  @Get('with-relations') findAllWithRelations() {
    return this.booksService.findAllWithRelations();
  }

  // Étape 22 : upload multiple (route de test)
  @Post('uploads')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: {
    files: { type: 'array', items: { type: 'string', format: 'binary' } } } } })
  @UseInterceptors(FilesInterceptor('files', 5, {
    storage: memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }))
  async uploadMultiple(@UploadedFiles() files: Express.Multer.File[]) {
    const validator = new FileTypeValidator({ fileType: /image\/(png|jpeg)$/ });
    if (!files?.length) throw new BadRequestException('Fichiers requis');
    for (const file of files) {
      if (!(await validator.isValid(file))) throw new BadRequestException();
    }
    return { count: files.length };
  }

  // Étape 21 : upload de la couverture
  @Post(':id/cover')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: {
    file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(), limits: { fileSize: 2 * 1024 * 1024 } }))
  uploadCover(@Param('id', ParseIntPipe) id: number,
    @UploadedFile(new ParseFilePipe({ validators: [
      new FileTypeValidator({ fileType: /image\/(png|jpeg)$/ }),
      new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }),
    ] })) file: Express.Multer.File) {
    return this.booksService.uploadCover(id, file);
  }

  @Delete(':id/soft') softDelete(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.softDelete(id);
  }
  @Patch(':id/restore') restore(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.restore(id);
  }

  // Étape 19 : relations
  @Patch(':id/author') assignAuthor(@Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignAuthorDto) {
    return this.booksService.assignAuthor(id, dto.authorId);
  }
  @Patch(':id/categories') assignCategories(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AssignCategoriesDto) {
    return this.booksService.assignCategories(id, dto.ids);
  }
  @Get(':id/details') details(@Param('id', ParseIntPipe) id: number) {
    return this.booksService.details(id);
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