
import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  // Menambahkan kategori baru
  async create(dto: CreateCategoryDto) {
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

    return this.prisma.category.create({
      data: {
        name: dto.name,
        type: dto.type,
        description: dto.description,
      },
    });
  }

  // Menampilkan semua kategori
  async findAll() {
    return this.prisma.category.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Menampilkan kategori berdasarkan ID
  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException('Kategori tidak ditemukan');
    }

    return category;
  }

  // Memperbarui kategori
  async update(id: string, dto: UpdateCategoryDto) {
    await this.findOne(id);

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        type: dto.type,
        description: dto.description,
      },
    });
  }

  // Menghapus kategori
  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.category.delete({
      where: { id },
    });
  }
}
