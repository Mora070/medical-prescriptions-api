import { ApiProperty } from '@nestjs/swagger';

import { PrescriptionItemResponseDto } from './prescription-item.response.dto';

export class PrescriptionResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  code!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty({
    nullable: true,
  })
  notes?: string;

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty({
    nullable: true,
  })
  consumedAt?: Date;

  @ApiProperty()
  patientId!: string;

  @ApiProperty()
  authorId!: string;

  @ApiProperty({
    type: [PrescriptionItemResponseDto],
  })
  items!: PrescriptionItemResponseDto[];
}