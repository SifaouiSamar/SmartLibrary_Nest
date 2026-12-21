import { Injectable, NotFoundException, ConflictException }
  from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Author } from './entities/author.entity.js';
import { CreateAuthorDto } from './dto/create-author.dto.js';
import { UpdateAuthorDto } from './dto/update-author.dto.js';

@Injectable()
export class AuthorsService {
  constructor(@InjectRepository(Author)
    private readonly repository: Repository<Author>) {}

  create(dto: CreateAuthorDto) {
    return this.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find();
  }

  async findOne(id: number) {
    const author = await this.repository.findOneBy({ id });
    if (!author) throw new NotFoundException('Auteur introuvable');
    return author;
  }

  async update(id: number, dto: UpdateAuthorDto) {
    const author = await this.findOne(id);
    return this.save(this.repository.merge(author, dto));
  }

  async remove(id: number) {
    return this.repository.remove(await this.findOne(id));
  }

  private async save(author: Author) {
    try {
      return await this.repository.save(author);
    } catch (e) {
      if (e instanceof QueryFailedError &&
        (e.driverError as { code?: string }).code === 'ER_DUP_ENTRY')
        throw new ConflictException('Email deja utilise');
      throw e;
    }
  }
}