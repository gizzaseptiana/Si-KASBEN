import { TransactionType } from '@prisma/client';

export class CreateCategoryDto {
  name: string;
  type: TransactionType;
  description?: string;
}