import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BooksModule } from './books/books.module.js';
import { AuthorsModule } from './authors/authors.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { MailModule } from './mail/mail.module.js';
import { LoansModule } from './loans/loans.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        type: 'mysql', host: c.getOrThrow('DB_HOST'),
        port: Number(c.getOrThrow('DB_PORT')),
        username: c.getOrThrow('DB_USERNAME'),
        password: c.getOrThrow('DB_PASSWORD'),
        database: c.getOrThrow('DB_NAME'),
        autoLoadEntities: true,
        synchronize: c.get('DB_SYNC') === 'true',
        retryAttempts: 5, retryDelay: 3000,
        extra: { allowPublicKeyRetrieval: true },
      }),
    }),
    BooksModule,
    AuthorsModule,
    CategoriesModule,
    UsersModule,
    AuthModule,
    MailModule,
    LoansModule,
  ],
  controllers: [AppController], providers: [AppService],
})
export class AppModule {}