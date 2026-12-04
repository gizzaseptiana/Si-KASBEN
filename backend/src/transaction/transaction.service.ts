
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

@Injectable()
export class TransactionService {
  constructor(private readonly prisma: PrismaService) {}

  // CREATE TRANSACTION
  async create(dto: CreateTransactionDto, userId: string) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    if (category.type !== dto.type) {
      throw new BadRequestException(
        'Jenis kategori tidak sesuai dengan jenis transaksi',
      );
    }

    return this.prisma.transaction.create({
      data: {
        title: dto.title,
        description: dto.description,
        amount: dto.amount,
        type: dto.type,
        transactionDate: new Date(dto.transactionDate),
        category: {
          connect: { id: dto.categoryId },
        },
        user: {
          connect: { id: userId },
        },
      },
      include: {
        category: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // READ ALL TRANSACTIONS
  async findAll() {
    return this.prisma.transaction.findMany({
      orderBy: {
        transactionDate: 'desc',
      },
      include: {
        category: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // READ ONE TRANSACTION
  async findOne(id: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
      include: {
        category: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaksi tidak ditemukan');
    }

    return transaction;
  }

  // UPDATE TRANSACTION
  async update(id: string, dto: UpdateTransactionDto) {
    const transaction = await this.findOne(id);

    if (dto.categoryId || dto.type) {
      if (!dto.categoryId) {
        throw new BadRequestException(
          'Kategori harus disertakan saat mengubah jenis transaksi',
        );
      }

      const category = await this.prisma.category.findUnique({
        where: { id: dto.categoryId },
      });

      if (!category) {
        throw new NotFoundException('Kategori tidak ditemukan');
      }

      const transactionType = dto.type ?? transaction.type;

      if (category.type !== transactionType) {
        throw new BadRequestException(
          'Jenis kategori tidak sesuai dengan jenis transaksi',
        );
      }
    }

    return this.prisma.transaction.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        amount: dto.amount,
        type: dto.type,
        transactionDate: dto.transactionDate
          ? new Date(dto.transactionDate)
          : undefined,
        category: dto.categoryId
          ? { connect: { id: dto.categoryId } }
          : undefined,
      },
      include: {
        category: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // DELETE TRANSACTION
  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.transaction.delete({
      where: { id },
    });
  }
}
