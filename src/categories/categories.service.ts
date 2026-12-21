import { Injectable, NotFoundException, ConflictException }
  from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryFailedError } from 'typeorm';
import { Category } from './entities/category.entity.js';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(@InjectRepository(Category)
    private readonly repository: Repository<Category>) {}

  create(dto: CreateCategoryDto) {
    return this.save(this.repository.create(dto));
  }

  findAll() {
    return this.repository.find();
  }

  async findOne(id: string) {
    const category = await this.repository.findOneBy({ id });
    if (!category) throw new NotFoundException('Categorie introuvable');
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    const category = await this.findOne(id);
    return this.save(this.repository.merge(category, dto));
  }

  async remove(id: string) {
    return this.repository.remove(await this.findOne(id));
  }

  private async save(category: Category) {
    try {
      return await this.repository.save(category);
    } catch (e) {
      if (e instanceof QueryFailedError &&
        (e.driverError as { code?: string }).code === 'ER_DUP_ENTRY')
        throw new ConflictException('Categorie deja existante');
      throw e;
    }
  }
}