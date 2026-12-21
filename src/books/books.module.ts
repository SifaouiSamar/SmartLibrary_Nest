import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './entities/book.entity.js';
import { Author } from '../authors/entities/author.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { BooksService } from './books.service.js';
import { BooksController } from './books.controller.js';
import { RolesGuard } from '../common/roles.js';

@Module({
  imports: [TypeOrmModule.forFeature([Book, Author, Category])],
  providers: [BooksService, RolesGuard],
  controllers: [BooksController],
  exports: [BooksService],
})
export class BooksModule {}