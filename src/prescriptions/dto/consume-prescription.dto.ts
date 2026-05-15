import { ApiProperty } from '@nestjs/swagger';

import { IsBoolean } from 'class-validator';

export class ConsumePrescriptionDto {
  @ApiProperty()
  @IsBoolean()
  consumed!: boolean;
}