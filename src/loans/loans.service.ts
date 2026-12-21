import { Injectable, Logger, NotFoundException,
  ConflictException } from '@nestjs/common';
import { DataSource, IsNull } from 'typeorm';
import { User } from '../users/entities/user.entity.js';
import { Book } from '../books/entities/book.entity.js';
import { Loan } from './entities/loan.entity.js';
import { MailService } from '../mail/mail.service.js';

@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);

  constructor(private dataSource: DataSource, private mail: MailService) {}

  async borrow(userId: string, bookId: number) {
    const result = await this.dataSource.transaction(async m => {
      const user = await m.findOne(User, {
        where: { id: userId }, lock: { mode: 'pessimistic_write' } });
      if (!user) throw new NotFoundException();
      const active = await m.count(Loan, {
        where: { user: { id: userId }, returnedAt: IsNull() } });
      if (active >= 3) throw new ConflictException('Limite atteinte');
      const book = await m.findOne(Book, {
        where: { id: bookId }, lock: { mode: 'pessimistic_write' } });
      if (!book || book.stock <= 0)
        throw new ConflictException('Indisponible');
      book.stock--;
      await m.save(book);
      const now = new Date();
      const loan = await m.save(m.create(Loan, {
        user, book, borrowedAt: now,
        dueDate: new Date(now.getTime() + 14 * 86400000),
        returnedAt: null,
      }));
      return { id: loan.id, bookId, dueDate: loan.dueDate,
        email: user.email, title: book.title };
    });
    // E-mail apres commit : un echec d'envoi n'annule pas l'emprunt
    await this.mail.loanCreated(result.email, result.title, result.dueDate)
      .catch(e => this.logger.warn(`Email emprunt non envoye : ${e.message}`));
    return { id: result.id, bookId: result.bookId, dueDate: result.dueDate };
  }

  async giveBack(userId: string, loanId: number) {
    const result = await this.dataSource.transaction(async m => {
      const user = await m.findOne(User, {
        where: { id: userId }, lock: { mode: 'pessimistic_write' } });
      if (!user) throw new NotFoundException();
      const loan = await m.findOne(Loan, {
        where: { id: loanId, user: { id: userId } },
        relations: { book: true } });
      if (!loan) throw new NotFoundException('Emprunt introuvable');
      if (loan.returnedAt !== null)
        throw new ConflictException('Emprunt deja rendu');
      const book = await m.findOne(Book, {
        where: { id: loan.book.id }, lock: { mode: 'pessimistic_write' } });
      if (!book) throw new NotFoundException('Livre introuvable');
      book.stock++;
      await m.save(book);
      loan.returnedAt = new Date();
      await m.save(Loan, loan);
      return { id: loan.id, returnedAt: loan.returnedAt,
        email: user.email, title: book.title };
    });
    // E-mail apres commit
    await this.mail.loanReturned(result.email, result.title)
      .catch(e => this.logger.warn(`Email retour non envoye : ${e.message}`));
    return { id: result.id, returnedAt: result.returnedAt };
  }
}