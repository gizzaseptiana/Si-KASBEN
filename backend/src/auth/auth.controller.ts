import {
  Controller,
  Post,
  Body,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import type { Request } from 'express';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserRole } from '@prisma/client';
import { Roles } from './decorators/roles.decorator';
import { RolesGuard } from './roles.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // Endpoint Register
  @Post('register')
  @ApiOperation({ summary: 'Registrasi akun baru' })
  @ApiResponse({ status: 201, description: 'Registrasi berhasil' })
  @ApiResponse({ status: 409, description: 'Email sudah terdaftar' })
  @ApiResponse({ status: 400, description: 'Validasi input gagal' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // Endpoint Login
  @Post('login')
  @ApiOperation({ summary: 'Login pengguna' })
  @ApiResponse({ status: 200, description: 'Login berhasil dan access token diberikan' })
  @ApiResponse({ status: 401, description: 'Email atau password salah' })
  @ApiResponse({ status: 400, description: 'Validasi input gagal' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // Endpoint Profile (wajib menggunakan JWT)
  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Melihat profil pengguna yang sedang login' })
  @ApiResponse({ status: 200, description: 'Profil pengguna berhasil ditampilkan' })
  @ApiResponse({ status: 401, description: 'Token tidak valid atau belum login' })
  getProfile(@Req() req: Request) {
    return (req as any).user;
  }

  // Endpoint khusus ADMIN (pengujian RBAC)
  @Get('admin-only')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Endpoint khusus ADMIN' })
  @ApiResponse({ status: 200, description: 'Berhasil mengakses endpoint ADMIN' })
  @ApiResponse({ status: 401, description: 'Token tidak valid atau belum login' })
  @ApiResponse({ status: 403, description: 'Akses ditolak karena bukan ADMIN' })
  adminOnly() {
    return {
      message: 'Berhasil! Kamu memiliki akses sebagai ADMIN.',
    };
  }
}