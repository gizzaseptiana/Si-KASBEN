
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CategoryModule } from './category/category.module';
import { TransactionModule } from './transaction/transaction.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { AuditLogModule } from './audit-log/audit-log.module';

@Module({
  imports: [PrismaModule, AuthModule, CategoryModule, TransactionModule, DashboardModule, AuditLogModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
