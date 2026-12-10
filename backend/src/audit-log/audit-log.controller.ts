import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuditLogService } from './audit-log.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('AuditLog')
@ApiBearerAuth()
@Controller('audit-log')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  // Menampilkan seluruh riwayat aktivitas (khusus ADMIN)
  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Menampilkan seluruh riwayat aktivitas sistem' })
  @ApiResponse({ status: 200, description: 'Riwayat aktivitas berhasil ditampilkan' })
  @ApiResponse({ status: 401, description: 'Belum login atau token tidak valid' })
  @ApiResponse({ status: 403, description: 'Hanya ADMIN yang dapat mengakses audit log' })
  findAll() {
    return this.auditLogService.findAll();
  }
}