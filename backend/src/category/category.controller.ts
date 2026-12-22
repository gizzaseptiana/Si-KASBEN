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

import { CategoryService } from './category.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('Category')
@ApiBearerAuth()
@Controller(['categories', 'kategori'])
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // Menambahkan kategori (ADMIN dan BENDAHARA)
  @Post()
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  @ApiOperation({ summary: 'Menambahkan kategori baru' })
  @ApiResponse({ status: 201, description: 'Kategori berhasil ditambahkan' })
  @ApiResponse({ status: 400, description: 'Data kategori tidak valid' })
  @ApiResponse({ status: 403, description: 'Tidak memiliki izin' })
  @ApiResponse({ status: 409, description: 'Kategori sudah tersedia' })
  create(
    @Body() dto: CreateCategoryDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.categoryService.create(dto, userId);
  }

  // Menampilkan semua kategori (semua role)
  @Get()
  @ApiOperation({ summary: 'Menampilkan semua kategori' })
  @ApiResponse({ status: 200, description: 'Daftar kategori berhasil ditampilkan' })
  @ApiResponse({ status: 401, description: 'Belum login atau token tidak valid' })
  findAll() {
    return this.categoryService.findAll();
  }

  // Menampilkan kategori berdasarkan ID (semua role)
  @Get(':id')
  @ApiOperation({ summary: 'Menampilkan detail kategori berdasarkan ID' })
  @ApiResponse({ status: 200, description: 'Detail kategori berhasil ditampilkan' })
  @ApiResponse({ status: 404, description: 'Kategori tidak ditemukan' })
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }

  // Memperbarui kategori (ADMIN dan BENDAHARA)
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  @ApiOperation({ summary: 'Memperbarui kategori' })
  @ApiResponse({ status: 200, description: 'Kategori berhasil diperbarui' })
  @ApiResponse({ status: 400, description: 'Data kategori tidak valid' })
  @ApiResponse({ status: 403, description: 'Tidak memiliki izin' })
  @ApiResponse({ status: 404, description: 'Kategori tidak ditemukan' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCategoryDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.categoryService.update(id, dto, userId);
  }

  // Menghapus kategori (khusus ADMIN)
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Menghapus kategori' })
  @ApiResponse({ status: 200, description: 'Kategori berhasil dihapus' })
  @ApiResponse({ status: 403, description: 'Hanya ADMIN yang dapat menghapus kategori' })
  @ApiResponse({ status: 404, description: 'Kategori tidak ditemukan' })
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.categoryService.remove(id, userId);
  }
}