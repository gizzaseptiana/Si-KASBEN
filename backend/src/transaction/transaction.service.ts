import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { AuditLogService } from '../audit-log/audit-log.service';

@Injectable()
export class TransactionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  private toFrontend(transaction: any) {
    return {
      ...transaction,
      jumlah: Number(transaction.amount),
      jenis:
        transaction.type === 'PEMASUKAN'
          ? 'masuk'
          : 'keluar',
      tanggal: transaction.transactionDate,
      kategoriId: transaction.categoryId,
      keterangan: transaction.description ?? transaction.title,
      kategori: transaction.category
        ? {
            ...transaction.category,
            nama: transaction.category.name,
            jenis:
              transaction.category.type === 'PEMASUKAN'
                ? 'masuk'
                : 'keluar',
          }
        : undefined,
    };
  }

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

    const transaction = await this.prisma.transaction.create({
      data: {
        title: dto.title ?? dto.description ?? 'Transaksi',
        description: dto.description,
        amount: dto.amount,
        type: dto.type,
        transactionDate: new Date(
          (dto as CreateTransactionDto & { date?: string }).transactionDate ??
            (dto as CreateTransactionDto & { date?: string }).date ??
            new Date().toISOString(),
        ),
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

    await this.auditLogService.createLog({
      userId,
      action: 'CREATE',
      entity: 'TRANSACTION',
      entityId: transaction.id,
      details: {
        title: transaction.title,
        amount: Number(transaction.amount),
        type: transaction.type,
      },
    });

    return this.toFrontend(transaction);
  }

  // READ ALL TRANSACTIONS
  async findAll() {
    const transactions = await this.prisma.transaction.findMany({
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

    return transactions.map((transaction) =>
      this.toFrontend(transaction),
    );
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

    return this.toFrontend(transaction);
  }

  // UPDATE TRANSACTION
  async update(
    id: string,
    dto: UpdateTransactionDto,
    userId: string,
  ) {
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

    const updatedTransaction = await this.prisma.transaction.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        amount: dto.amount,
        type: dto.type,
        transactionDate: dto.transactionDate
          ? new Date(dto.transactionDate)
          : (dto as UpdateTransactionDto & { date?: string }).date
            ? new Date((dto as UpdateTransactionDto & { date?: string }).date!)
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

    await this.auditLogService.createLog({
      userId,
      action: 'UPDATE',
      entity: 'TRANSACTION',
      entityId: updatedTransaction.id,
      details: {
        title: updatedTransaction.title,
        amount: Number(updatedTransaction.amount),
        type: updatedTransaction.type,
      },
    });

    return this.toFrontend(updatedTransaction);
  }

  // DELETE TRANSACTION
  async remove(id: string, userId: string) {
    const transaction = await this.findOne(id);

    const deletedTransaction = await this.prisma.transaction.delete({
      where: { id },
    });

    await this.auditLogService.createLog({
      userId,
      action: 'DELETE',
      entity: 'TRANSACTION',
      entityId: deletedTransaction.id,
      details: {
        title: transaction.title,
        amount: Number(transaction.amount),
        type: transaction.type,
      },
    });

    return this.toFrontend(deletedTransaction);
  }
}