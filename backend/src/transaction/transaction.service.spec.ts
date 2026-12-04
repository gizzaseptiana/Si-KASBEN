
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
        categoryId: dto.categoryId,
        userId,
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

  async update(id: string, dto: UpdateTransactionDto) {
    const existingTransaction = await this.findOne(id);

    const categoryId = dto.categoryId ?? existingTransaction.categoryId;
    const type = dto.type ?? existingTransaction.type;

    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    if (category.type !== type) {
      throw new BadRequestException(
        'Jenis kategori tidak sesuai dengan jenis transaksi',
      );
    }

    return this.prisma.transaction.update({
      where: { id },
      data: {
        ...dto,
        transactionDate: dto.transactionDate
          ? new Date(dto.transactionDate)
          : undefined,
      },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.transaction.delete({
      where: { id },
    });
  }
}
