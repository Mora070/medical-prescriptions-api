import { ApiProperty } from '@nestjs/swagger';

import {
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreatePrescriptionItemDto {
  @ApiProperty()
  @IsString()
  name!: string;

  @ApiProperty({
    required: false,
  })
  @IsOptional()
  @IsString()
  dosage?: string;

  @ApiProperty({
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @ApiProperty({
    required: false,
  })
  @IsOptional()
  @IsString()
  instructions?: string;
}