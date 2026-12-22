
import { Transform } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsEnum,
  IsDateString,
  IsUUID,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';
import { TransactionType } from '@prisma/client';

export class CreateTransactionDto {
  @Transform(({ value, obj }) => value ?? obj.keterangan ?? 'Transaksi')
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title?: string;

  @Transform(({ value, obj }) => value ?? obj.keterangan)
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @Transform(({ value, obj }) => value ?? obj.jumlah)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @Transform(({ value, obj }) => {
    if (value) return value;
    if (obj.jenis === 'masuk') return TransactionType.PEMASUKAN;
    if (obj.jenis === 'keluar') return TransactionType.PENGELUARAN;
    return obj.jenis;
  })
  @IsEnum(TransactionType)
  type: TransactionType;

  @Transform(({ value, obj }) => value ?? obj.tanggal ?? obj.date)
  @IsOptional()
  @IsDateString()
  transactionDate?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @Transform(({ value, obj }) => value ?? obj.kategoriId)
  @IsUUID()
  categoryId: string;
}
