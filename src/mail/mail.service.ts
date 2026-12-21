import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailer: MailerService) {}

  welcome(email: string) {
    return this.mailer.sendMail({
      to: email, subject: 'Bienvenue',
      template: 'welcome', context: { name: email },
    });
  }

  reset(email: string, token: string) {
    return this.mailer.sendMail({
      to: email, subject: 'Reinitialisation',
      text: `Token de reinitialisation (15 minutes) : ${token}`,
    });
  }

  loanCreated(email: string, title: string, dueDate: Date) {
    return this.mailer.sendMail({
      to: email, subject: 'Emprunt confirme',
      text: `Vous avez emprunte "${title}". Retour avant le `
        + `${dueDate.toISOString().slice(0, 10)}.`,
    });
  }

  loanReturned(email: string, title: string) {
    return this.mailer.sendMail({
      to: email, subject: 'Retour confirme',
      text: `Le retour du livre "${title}" a bien ete enregistre.`,
    });
  }
}