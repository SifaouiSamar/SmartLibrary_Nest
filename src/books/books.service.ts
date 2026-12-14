import { Injectable, NotFoundException, ConflictException }
  from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Book } from './entities/book.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
@Injectable()
export class BooksService {
  constructor(@InjectRepository(Book)
    private readonly repository: Repository&lt;Book&gt;) {}
  async create(dto: CreateBookDto) {
    try { return await this.repository.save(this.repository.create(dto)); }
    catch (e) {
      if (e instanceof QueryFailedError &amp;&amp;
        (e.driverError as {code?: string}).code === 'ER_DUP_ENTRY')
        throw new ConflictException('ISBN deja utilise');
      throw e;
    }
  }
  findAll() { return this.repository.find(); }
  async findOne(id: number) {
    const book = await this.repository.findOneBy({ id });
    if (!book) throw new NotFoundException('Livre introuvable');
    return book;
  }
  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);
    const book = await this.repository.preload({ ...dto, id });
    if (!book) throw new NotFoundException();
    return this.repository.save(book);
  }
  async remove(id: number) {
    return this.repository.remove(await this.findOne(id));
  }
}