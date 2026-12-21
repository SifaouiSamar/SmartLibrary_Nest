import { vi } from 'vitest';
import { Repository } from 'typeorm';
import { BooksService } from './books.service.js';
import { Book } from './entities/book.entity.js';
import { Author } from '../authors/entities/author.entity.js';
import { Category } from '../categories/entities/category.entity.js';

describe('BooksService', () => {
  const repo = { find: vi.fn(), findOneBy: vi.fn() };
  const service = new BooksService(
    repo as unknown as Repository<Book>,
    {} as unknown as Repository<Author>,
    {} as unknown as Repository<Category>,
  );

  it('returns books', async () => {
    repo.find.mockResolvedValue([{ id: 1 }]);
    expect(await service.findAll()).toEqual([{ id: 1 }]);
  });

  it('rejects missing book', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(999)).rejects.toThrow();
  });
});