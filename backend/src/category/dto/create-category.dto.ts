
import { TransactionType } from '@prisma/client';
import { Transform } from 'class-transformer';
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class CreateCategoryDto {
  @Transform(({ value, obj }) => value ?? obj.nama)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;

  @Transform(({ value, obj }) => {
    if (value) return value;
    if (obj.jenis === 'masuk') return TransactionType.PEMASUKAN;
    if (obj.jenis === 'keluar') return TransactionType.PENGELUARAN;
    return obj.jenis;
  })
  @IsEnum(TransactionType)
  @IsNotEmpty()
  type: TransactionType;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
