import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { AuditLogService } from '../audit-log/audit-log.service';

@Injectable()
export class CategoryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditLogService: AuditLogService,
  ) {}

  // Menambahkan kategori baru
  async create(dto: CreateCategoryDto, userId: string) {
    const existingCategory = await this.prisma.category.findUnique({
      where: {
        name_type: {
          name: dto.name,
          type: dto.type,
        },
      },
    });

    if (existingCategory) {
      throw new ConflictException('Kategori sudah tersedia');
    }

    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        type: dto.type,
        description: dto.description,
      },
    });

    await this.auditLogService.createLog({
      userId,
      action: 'CREATE',
      entity: 'CATEGORY',
      entityId: category.id,
      details: {
        name: category.name,
        type: category.type,
      },
    });

    return category;
  }

  // Menampilkan semua kategori
  async findAll() {
    const categories = await this.prisma.category.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return categories.map((category) => ({
      ...category,
      nama: category.name,
      jenis:
        category.type === 'PEMASUKAN'
          ? 'masuk'
          : 'keluar',
    }));
  }

  // Menampilkan kategori berdasarkan ID
  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return {
      ...category,
      nama: category.name,
      jenis:
        category.type === 'PEMASUKAN'
          ? 'masuk'
          : 'keluar',
    };
  }

  // Memperbarui kategori
  async update(id: string, dto: UpdateCategoryDto, userId: string) {
    await this.findOne(id);

    const updatedCategory = await this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type,
        description: dto.description,
      },
    });

    await this.auditLogService.createLog({
      userId,
      action: 'UPDATE',
      entity: 'CATEGORY',
      entityId: updatedCategory.id,
      details: {
        name: updatedCategory.name,
        type: updatedCategory.type,
      },
    });

    return updatedCategory;
  }

  // Menghapus kategori
  async remove(id: string, userId: string) {
    const category = await this.findOne(id);

    const deletedCategory = await this.prisma.category.delete({
      where: { id },
    });

    await this.auditLogService.createLog({
      userId,
      action: 'DELETE',
      entity: 'CATEGORY',
      entityId: deletedCategory.id,
      details: {
        name: category.name,
        type: category.type,
      },
    });

    return deletedCategory;
  }
}