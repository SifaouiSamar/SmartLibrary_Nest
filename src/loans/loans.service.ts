import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class LoansService {
  constructor(private dataSource: DataSource) {}
}