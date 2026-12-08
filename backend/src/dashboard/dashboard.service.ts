import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, TransactionType } from '@prisma/client';
import { DateRangeDto } from './dto/date-range.dto'; // sesuaikan path DTO Anda

export interface DashboardSummary {
  totalPemasukan: number;
  totalPengeluaran: number;
  saldoKas: number;
  jumlahTransaksi: number;
}

export interface MonthlySummaryItem {
  bulan: string;
  totalPemasukan: number;
  totalPengeluaran: number;
}

export interface PeriodSummary {
  startDate: string;
  endDate: string;
  totalPemasukan: number;
  totalPengeluaran: number;
  saldoBersih: number;
  jumlahTransaksi: number;
}

export interface CategorySummaryItem {
  categoryId: string;
  namaKategori: string;
  type: TransactionType;
  total: number;
  jumlahTransaksi: number;
}

export interface MonthlyBalanceItem {
  bulan: string;
  totalPemasukan: number;
  totalPengeluaran: number;
  saldoKas: number;
}

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getSummary(): Promise<DashboardSummary> {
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

    const endDate = new Date(
      Date.UTC(
        currentMonth.getUTCFullYear(),
        currentMonth.getUTCMonth() + 1,
        1,
      ),
    );

    const transactions = await this.prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: startDate,
          lt: endDate,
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
  async getLatestTransactions(): Promise<
    Prisma.TransactionGetPayload<{
      include: {
        category: true;
        user: {
          select: {
            id: true;
            name: true;
            email: true;
          };
        };
      };
    }>[]
  > {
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
  async getPeriodSummary(dto: DateRangeDto): Promise<PeriodSummary> {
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
  async getCategorySummary(): Promise<CategorySummaryItem[]> {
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

    const categoryMap = new Map(
      categories.map((category) => [category.id, category.name]),
    );

    return summaries.map((item) => ({
      categoryId: item.categoryId,
      namaKategori:
        categoryMap.get(item.categoryId) ?? 'Kategori tidak ditemukan',
      type: item.type,
      total: Number(item._sum.amount ?? 0),
      jumlahTransaksi: item._count._all,
    }));
  }

  // MONTHLY CASH BALANCE
  async getMonthlyBalance(): Promise<MonthlyBalanceItem[]> {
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

    const endDate = new Date(
      Date.UTC(
        currentMonth.getUTCFullYear(),
        currentMonth.getUTCMonth() + 1,
        1,
      ),
    );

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
            transactionDate: {
              gte: startDate,
              lt: endDate,
            },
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

    const monthlyTotals = new Map<
      string,
      { pemasukan: number; pengeluaran: number }
    >();

    for (const transaction of transactions) {
      const date = new Date(transaction.transactionDate);
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;

      const summary = monthlyTotals.get(key) ?? {
        pemasukan: 0,
        pengeluaran: 0,
      };

      if (transaction.type === TransactionType.PEMASUKAN) {
        summary.pemasukan += Number(transaction.amount);
      } else {
        summary.pengeluaran += Number(transaction.amount);
      }

      monthlyTotals.set(key, summary);
    }

    const monthlyData: MonthlyBalanceItem[] = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(
        Date.UTC(
          currentMonth.getUTCFullYear(),
          currentMonth.getUTCMonth() - 5 + i,
          1,
        ),
      );

      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;

      const summary = monthlyTotals.get(key) ?? {
        pemasukan: 0,
        pengeluaran: 0,
      };

      saldoKas += summary.pemasukan - summary.pengeluaran;

      monthlyData.push({
        bulan: `${monthNames[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
        totalPemasukan: summary.pemasukan,
        totalPengeluaran: summary.pengeluaran,
        saldoKas,
      });
    }

    return monthlyData;
  }
}