import { Module } from '@nestjs/common';
import { PatientsController } from './patients.controller';
import { PrescriptionsModule } from '../prescriptions/prescriptions.module';

@Module({
  controllers: [PatientsController],
  imports: [PrescriptionsModule],
})
export class PatientsModule {}
