import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsInt,
  IsOptional,
  IsString,
  Min,
  IsEnum,
} from 'class-validator';

import { Type } from 'class-transformer';

import { PrescriptionStatus } from '@prisma/client';

export class QueryPrescriptionsDto {
  @ApiPropertyOptional({
    default: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    default: 10,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional({
    enum: PrescriptionStatus,
  })
  @IsOptional()
  @IsEnum(PrescriptionStatus)
  status?: PrescriptionStatus;

  // =========================
  // SEARCH
  // =========================

  @ApiPropertyOptional({
    example: 'RX-001',
    description:
      'Buscar por código, notas o medicamentos',
  })
  @IsOptional()
  @IsString()
  search?: string;
}