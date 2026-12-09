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

@Controller('categories')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  // Menambahkan kategori (ADMIN dan BENDAHARA)
  @Post()
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  create(
    @Body() dto: CreateCategoryDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.categoryService.create(dto, userId);
  }

  // Menampilkan semua kategori (semua role)
  @Get()
  findAll() {
    return this.categoryService.findAll();
  }

  // Menampilkan kategori berdasarkan ID (semua role)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }

  // Memperbarui kategori (ADMIN dan BENDAHARA)
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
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
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.categoryService.remove(id, userId);
  }
}