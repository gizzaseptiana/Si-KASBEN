import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionType } from '@prisma/client';
import { DateRangeDto } from './dto/date-range.dto'; // sesuaikan path DTO Anda

export interface MonthlySummaryItem {
  bulan: string;
  totalPemasukan: number;
  totalPengeluaran: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary() {
    const [totalPemasukan, totalPengeluaran, jumlahTransaksi] =
      await Promise.all([
        this.prisma.transaction.aggregate({
          where: {
            type: TransactionType.PEMASUKAN,
          },
          _sum: {
            amount: true,
          },
        }),
        this.prisma.transaction.aggregate({
          where: {
            type: TransactionType.PENGELUARAN,
          },
          _sum: {
            amount: true,
          },
        }),
        this.prisma.transaction.count(),
      ]);

    const pemasukan = Number(totalPemasukan._sum.amount ?? 0);
    const pengeluaran = Number(totalPengeluaran._sum.amount ?? 0);

    return {
      totalPemasukan: pemasukan,
      totalPengeluaran: pengeluaran,
      saldoKas: pemasukan - pengeluaran,
      jumlahTransaksi,
    };
  }

  // MONTHLY TRANSACTION SUMMARY
  async getMonthlySummary(): Promise<MonthlySummaryItem[]> {
    const now = new Date();

    const currentMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );

    const startDate = new Date(
      Date.UTC(
        currentMonth.getUTCFullYear(),
        currentMonth.getUTCMonth() - 5,
        1,
      ),
    );

    const transactions = await this.prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: startDate,
        },
      },
      select: {
        amount: true,
        type: true,
        transactionDate: true,
      },
    });

    const monthNames = [
      'Januari',
      'Februari',
      'Maret',
      'April',
      'Mei',
      'Juni',
      'Juli',
      'Agustus',
      'September',
      'Oktober',
      'November',
      'Desember',
    ];

    const monthlyData = new Map<string, MonthlySummaryItem>();

    // Siapkan enam bulan terakhir, termasuk bulan tanpa transaksi
    for (let i = 0; i < 6; i++) {
      const date = new Date(
        Date.UTC(
          currentMonth.getUTCFullYear(),
          currentMonth.getUTCMonth() - 5 + i,
          1,
        ),
      );

      const year = date.getUTCFullYear();
      const month = date.getUTCMonth();
      const key = `${year}-${month}`;

      monthlyData.set(key, {
        bulan: `${monthNames[month]} ${year}`,
        totalPemasukan: 0,
        totalPengeluaran: 0,
      });
    }

    // Kelompokkan transaksi berdasarkan bulan
    for (const transaction of transactions) {
      const date = new Date(transaction.transactionDate);
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;

      const summary = monthlyData.get(key);
      if (!summary) continue;

      if (transaction.type === TransactionType.PEMASUKAN) {
        summary.totalPemasukan += Number(transaction.amount);
      } else if (transaction.type === TransactionType.PENGELUARAN) {
        summary.totalPengeluaran += Number(transaction.amount);
      }
    }

    return Array.from(monthlyData.values());
  }

  // LATEST TRANSACTIONS
  async getLatestTransactions() {
    return this.prisma.transaction.findMany({
      orderBy: {
        transactionDate: 'desc',
      },
      take: 5,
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

  // TRANSACTION SUMMARY BY DATE RANGE
  async getPeriodSummary(dto: DateRangeDto) {
    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      throw new BadRequestException('Format tanggal awal atau akhir tidak valid');
    }

    startDate.setUTCHours(0, 0, 0, 0);
    endDate.setUTCHours(23, 59, 59, 999);

    if (startDate > endDate) {
      throw new BadRequestException(
        'Tanggal awal tidak boleh melebihi tanggal akhir',
      );
    }

    const [totalPemasukan, totalPengeluaran, jumlahTransaksi] =
      await Promise.all([
        this.prisma.transaction.aggregate({
          where: {
            transactionDate: {
              gte: startDate,
              lte: endDate,
            },
            type: TransactionType.PEMASUKAN,
          },
          _sum: {
            amount: true,
          },
        }),
        this.prisma.transaction.aggregate({
          where: {
            transactionDate: {
              gte: startDate,
              lte: endDate,
            },
            type: TransactionType.PENGELUARAN,
          },
          _sum: {
            amount: true,
          },
        }),
        this.prisma.transaction.count({
          where: {
            transactionDate: {
              gte: startDate,
              lte: endDate,
            },
          },
        }),
      ]);

    const pemasukan = Number(totalPemasukan._sum.amount ?? 0);
    const pengeluaran = Number(totalPengeluaran._sum.amount ?? 0);

    return {
      startDate: dto.startDate,
      endDate: dto.endDate,
      totalPemasukan: pemasukan,
      totalPengeluaran: pengeluaran,
      saldoBersih: pemasukan - pengeluaran,
      jumlahTransaksi,
    };
  }
    // CATEGORY TRANSACTION SUMMARY
  async getCategorySummary() {
    const summaries = await this.prisma.transaction.groupBy({
      by: ['categoryId', 'type'],
      _sum: {
        amount: true,
      },
      _count: {
        _all: true,
      },
    });

    const categoryIds = [
      ...new Set(summaries.map((item) => item.categoryId)),
    ];

    const categories = await this.prisma.category.findMany({
      where: {
        id: {
          in: categoryIds,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    return summaries.map((item) => ({
      categoryId: item.categoryId,
      namaKategori:
        categories.find((category) => category.id === item.categoryId)?.name,
      type: item.type,
      total: Number(item._sum.amount ?? 0),
      jumlahTransaksi: item._count._all,
    }));
  }
    // MONTHLY CASH BALANCE
  async getMonthlyBalance() {
    const now = new Date();

    const currentMonth = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
    );

    const startDate = new Date(
      Date.UTC(
        currentMonth.getUTCFullYear(),
        currentMonth.getUTCMonth() - 5,
        1,
      ),
    );

    // Hitung saldo sebelum periode enam bulan terakhir
    const [previousIncome, previousExpense, transactions] =
      await Promise.all([
        this.prisma.transaction.aggregate({
          where: {
            transactionDate: { lt: startDate },
            type: TransactionType.PEMASUKAN,
          },
          _sum: { amount: true },
        }),

        this.prisma.transaction.aggregate({
          where: {
            transactionDate: { lt: startDate },
            type: TransactionType.PENGELUARAN,
          },
          _sum: { amount: true },
        }),

        this.prisma.transaction.findMany({
          where: {
            transactionDate: { gte: startDate },
          },
          select: {
            amount: true,
            type: true,
            transactionDate: true,
          },
        }),
      ]);

    let saldoKas =
      Number(previousIncome._sum.amount ?? 0) -
      Number(previousExpense._sum.amount ?? 0);

    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April',
      'Mei', 'Juni', 'Juli', 'Agustus',
      'September', 'Oktober', 'November', 'Desember',
    ];

    const monthlyData = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(
        Date.UTC(
          currentMonth.getUTCFullYear(),
          currentMonth.getUTCMonth() - 5 + i,
          1,
        ),
      );

      const nextMonth = new Date(
        Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1),
      );

      let pemasukan = 0;
      let pengeluaran = 0;

      for (const transaction of transactions) {
        const transactionDate = new Date(transaction.transactionDate);

        if (
          transactionDate >= date &&
          transactionDate < nextMonth
        ) {
          if (transaction.type === TransactionType.PEMASUKAN) {
            pemasukan += Number(transaction.amount);
          } else {
            pengeluaran += Number(transaction.amount);
          }
        }
      }

      saldoKas += pemasukan - pengeluaran;

      monthlyData.push({
        bulan: `${monthNames[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
        totalPemasukan: pemasukan,
        totalPengeluaran: pengeluaran,
        saldoKas,
      });
    }

    return monthlyData;
  }
}