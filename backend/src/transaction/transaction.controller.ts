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

@Controller('transactions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TransactionController {
  constructor(
    private readonly transactionService: TransactionService,
  ) {}

  // CREATE TRANSACTION
  @Post()
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
  create(
    @Body() dto: CreateTransactionDto,
    @CurrentUser('userId') userId: string,
  ) {
    return this.transactionService.create(dto, userId);
  }

  // READ ALL TRANSACTIONS
  @Get()
  findAll() {
    return this.transactionService.findAll();
  }

  // READ ONE TRANSACTION
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.transactionService.findOne(id);
  }

  // UPDATE TRANSACTION
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.BENDAHARA)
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
  remove(
    @Param('id') id: string,
    @CurrentUser('userId') userId: string,
  ) {
    return this.transactionService.remove(id, userId);
  }
}