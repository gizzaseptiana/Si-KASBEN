import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { DateRangeDto } from './dto/date-range.dto';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  @ApiOperation({ summary: 'Menampilkan ringkasan dashboard' })
  @ApiResponse({ status: 200, description: 'Ringkasan dashboard berhasil ditampilkan' })
  getDashboard() {
    return this.dashboardService.getSummary();
  }

  @Get('summary')
  @ApiOperation({ summary: 'Menampilkan ringkasan kas keseluruhan' })
  @ApiResponse({ status: 200, description: 'Ringkasan kas berhasil ditampilkan' })
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('monthly-summary')
  @ApiOperation({ summary: 'Menampilkan ringkasan pemasukan dan pengeluaran bulanan' })
  @ApiResponse({ status: 200, description: 'Ringkasan bulanan berhasil ditampilkan' })
  getMonthlySummary() {
    return this.dashboardService.getMonthlySummary();
  }

  @Get('category-summary')
  @ApiOperation({ summary: 'Menampilkan ringkasan transaksi berdasarkan kategori' })
  @ApiResponse({ status: 200, description: 'Ringkasan kategori berhasil ditampilkan' })
  getCategorySummary() {
    return this.dashboardService.getCategorySummary();
  }

  @Get('monthly-balance')
  @ApiOperation({ summary: 'Menampilkan perkembangan saldo kas bulanan' })
  @ApiResponse({ status: 200, description: 'Perkembangan saldo bulanan berhasil ditampilkan' })
  getMonthlyBalance() {
    return this.dashboardService.getMonthlyBalance();
  }

  @Get('latest-transactions')
  @ApiOperation({ summary: 'Menampilkan lima transaksi terbaru' })
  @ApiResponse({ status: 200, description: 'Transaksi terbaru berhasil ditampilkan' })
  getLatestTransactions() {
    return this.dashboardService.getLatestTransactions();
  }

  @Get('period-summary')
  @ApiOperation({ summary: 'Menampilkan ringkasan transaksi berdasarkan periode tanggal' })
  @ApiResponse({ status: 200, description: 'Ringkasan periode berhasil ditampilkan' })
  @ApiResponse({ status: 400, description: 'Rentang tanggal tidak valid' })
  getPeriodSummary(
    @Query() query: DateRangeDto,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.dashboardService.getPeriodSummary({
      startDate: query.startDate ?? from,
      endDate: query.endDate ?? to,
    });
  }
}