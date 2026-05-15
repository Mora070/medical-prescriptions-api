import { ApiProperty } from '@nestjs/swagger';

export class PatientListResponseDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty()
  email!: string;
}