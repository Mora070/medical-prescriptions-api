import { ApiProperty } from '@nestjs/swagger';

export class PrescriptionItemResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({
    nullable: true, 
  })
  dosage?: string;

  @ApiProperty({
    nullable: true,
  })
  quantity?: number;

  @ApiProperty({
    nullable: true,
  })
  instructions?: string;
}