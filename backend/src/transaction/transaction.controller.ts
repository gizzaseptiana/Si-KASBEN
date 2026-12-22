import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';

import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

import { UserRole } from '@prisma/client';

@ApiTags('Transaction')
@ApiBearerAuth()
@Controller(['transactions', 'transaksi'])
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionController {
  constructor(
    private readonly transactionService: TransactionService,
  ) {}

  // CREATE TRANSACTION
  @Post()
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  @ApiOperation({ summary: 'Menambahkan transaksi baru' })
  @ApiResponse({ status: 201, description: 'Transaksi berhasil ditambahkan' })
  @ApiResponse({ status: 400, description: 'Data transaksi tidak valid atau jenis kategori tidak sesuai' })
  @ApiResponse({ status: 403, description: 'Tidak memiliki izin' })
  @ApiResponse({ status: 404, description: 'Kategori tidak ditemukan' })
  create(
    @Body() dto: CreateTransactionDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.transactionService.create(dto, userId);
  }

  // READ ALL TRANSACTIONS
  @Get()
  @ApiOperation({ summary: 'Menampilkan semua transaksi' })
  @ApiResponse({ status: 200, description: 'Daftar transaksi berhasil ditampilkan' })
  @ApiResponse({ status: 401, description: 'Belum login atau token tidak valid' })
  findAll() {
    return this.transactionService.findAll();
  }

  // READ ONE TRANSACTION
  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail transaksi berdasarkan ID' })
  @ApiResponse({ status: 200, description: 'Detail transaksi berhasil ditampilkan' })
  @ApiResponse({ status: 404, description: 'Transaksi tidak ditemukan' })
  findOne(@Param('id') id: string) {
    return this.transactionService.findOne(id);
  }

  // UPDATE TRANSACTION
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  @ApiOperation({ summary: 'Memperbarui transaksi' })
  @ApiResponse({ status: 200, description: 'Transaksi berhasil diperbarui' })
  @ApiResponse({ status: 400, description: 'Data tidak valid atau jenis kategori tidak sesuai' })
  @ApiResponse({ status: 403, description: 'Tidak memiliki izin' })
  @ApiResponse({ status: 404, description: 'Transaksi atau kategori tidak ditemukan' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTransactionDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.transactionService.update(id, dto, userId);
  }

  // DELETE TRANSACTION
  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  @ApiOperation({ summary: 'Menghapus transaksi' })
  @ApiResponse({ status: 200, description: 'Transaksi berhasil dihapus' })
  @ApiResponse({ status: 403, description: 'Tidak memiliki izin' })
  @ApiResponse({ status: 404, description: 'Transaksi tidak ditemukan' })
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.transactionService.remove(id, userId);
  }
}