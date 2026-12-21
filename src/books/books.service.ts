import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable, NotFoundException, ConflictException }
  from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError, Not, IsNull, LessThan,
  MoreThan, Between, Like, Brackets, In } from 'typeorm';
import { Book } from './entities/book.entity.js';
import { Author } from '../authors/entities/author.entity.js';
import { Category } from '../categories/entities/category.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { SearchBookDto } from './dto/search-book.dto.js';
@Injectable()
export class BooksService {
  constructor(@InjectRepository(Book)
    private readonly repository: Repository<Book>,
    @InjectRepository(Author)
    private readonly authorRepository: Repository<Author>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>) {}
  async create(dto: CreateBookDto) {
    try { return await this.repository.save(this.repository.create(dto)); }
    catch (e) {
      if (e instanceof QueryFailedError &&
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
  async softDelete(id: number) {
    await this.findOne(id);
    return this.repository.softDelete(id);
  }
  trash() {
    return this.repository.find({ withDeleted: true,
      where: { deletedAt: Not(IsNull()) } });
  }
  async restore(id: number) {
    const book = await this.repository.findOne({ where: { id },
      withDeleted: true });
    if (!book) throw new NotFoundException();
    return this.repository.recover(book);
  }

  // Étape 15 : méthodes Repository
  priceLessThan60() {
    return this.repository.findBy({ price: LessThan(60) });
  }
  priceBetween50And100() {
    return this.repository.findBy({ price: Between(50, 100) });
  }
  titleLikeNest() {
    return this.repository.findBy({ title: Like('%Nest%') });
  }
  countInStock() {
    return this.repository.count({ where: { stock: MoreThan(0) } });
  }
  selection() {
    return this.repository.find({
      select: { id: true, title: true, price: true },
      where: [{ year: 2020 }, { year: 2024 }],
      order: { price: 'ASC' }, skip: 0, take: 5,
    });
  }

  // Étape 16 : pagination et filtre
  async search(dto: SearchBookDto) {
    const qb = this.repository.createQueryBuilder('book');
    if (dto.search) qb.where('book.title LIKE :title',
      { title: `%${dto.search}%` });
    const [data, total] = await qb.orderBy('book.price', 'ASC')
      .addOrderBy('book.id', 'ASC').skip((dto.page - 1) * dto.limit)
      .take(dto.limit).getManyAndCount();
    return { data, total, page: dto.page, limit: dto.limit,
      totalPages: Math.ceil(total / dto.limit) };
  }

  // Étape 17 : requêtes avancées
  statistics() {
    return this.repository.createQueryBuilder('book')
      .select('book.year', 'year')
      .addSelect('COUNT(book.id)', 'total')
      .addSelect('AVG(book.price)', 'averagePrice')
      .groupBy('book.year')
      .having('COUNT(book.id) >= :min', { min: 2 })
      .getRawMany();
  }
  offers() {
    return this.repository.createQueryBuilder('book')
      .where('book.stock > :stock', { stock: 0 })
      .andWhere(new Brackets(qb => {
        qb.where('book.price < :price', { price: 60 })
          .orWhere('book.year IN (:...years)', { years: [2020, 2024] });
      })).getMany();
  }

  // Étape 19 : relations
  async assignAuthor(id: number, authorId: number) {
    const book = await this.findOne(id);
    const author = await this.authorRepository.findOneBy({ id: authorId });
    if (!author) throw new NotFoundException('Auteur introuvable');
    book.author = author;
    return this.repository.save(book);
  }

  async assignCategories(id: number, ids: string[]) {
    const book = await this.findOne(id);
    const categories = await this.categoryRepository.findBy({ id: In(ids) });
    if (categories.length !== new Set(ids).size)
      throw new NotFoundException('Categorie introuvable');
    book.categories = categories;
    return this.repository.save(book);
  }

  async details(id: number) {
    const book = await this.repository.findOne({ where: { id },
      relations: { author: true, categories: true } });
    if (!book) throw new NotFoundException('Livre introuvable');
    return book;
  }

  findAllWithRelations() {
    return this.repository.createQueryBuilder('book')
      .leftJoinAndSelect('book.author', 'author')
      .leftJoinAndSelect('book.categories', 'category')
      .getMany();
  }

  // Étape 21 : upload de la couverture
  async uploadCover(id: number, file: Express.Multer.File) {
    const book = await this.findOne(id);
    const name = randomUUID() + (file.mimetype === 'image/png' ? '.png' : '.jpg');
    await mkdir('uploads', { recursive: true });
    await writeFile(join('uploads', name), file.buffer);
    book.cover = name;
    return this.repository.save(book);
  }
}