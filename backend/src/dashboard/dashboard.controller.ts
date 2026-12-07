import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { DateRangeDto } from './dto/date-range.dto';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  getSummary() {
    return this.dashboardService.getSummary();
  }

  @Get('monthly-summary')
  getMonthlySummary() {
    return this.dashboardService.getMonthlySummary();
  }
    @Get('category-summary')
  getCategorySummary() {
    return this.dashboardService.getCategorySummary();
  }
    @Get('monthly-balance')
  getMonthlyBalance() {
    return this.dashboardService.getMonthlyBalance();
  }

  @Get('latest-transactions')
  getLatestTransactions() {
    return this.dashboardService.getLatestTransactions();
  }

  @Get('period-summary')
  getPeriodSummary(@Query() query: DateRangeDto) {
    return this.dashboardService.getPeriodSummary(query);
  }
}