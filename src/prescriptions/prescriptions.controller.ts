import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';

import { PrescriptionsService } from './prescriptions.service';

import { CreatePrescriptionDto } from './dto/create-prescription.dto';

import { QueryPrescriptionsDto } from './dto/query-prescriptions.dto';

import { PrescriptionResponseDto } from './dto/responses/prescription.response.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../common/guards/roles.guard';

import { Roles } from '../common/decorators/roles.decorator';

import { Role } from '../common/enums/role.enum';

@ApiTags('Prescriptions')
@ApiBearerAuth('access-token')
@Controller('prescriptions')
export class PrescriptionsController {
  constructor(
    private readonly prescriptionsService: PrescriptionsService,
  ) {}

  // =========================
  // CREATE PRESCRIPTION
  // ONLY DOCTOR
  // =========================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR)
  @ApiCreatedResponse({
    type: PrescriptionResponseDto,
  })
  @Post()
  createPrescription(
    @Req() req: any,

    @Body()
    createPrescriptionDto: CreatePrescriptionDto,
  ) {
    return this.prescriptionsService.createPrescription(
      req.user.id,
      createPrescriptionDto,
    );
  }

  // =========================
  // LIST PRESCRIPTIONS
  // DOCTOR -> ONLY HIS
  // ADMIN -> ALL
  // =========================

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR, Role.ADMIN)
  @ApiOkResponse({
    type: [PrescriptionResponseDto],
  })
  @Get()
  getDoctorPrescriptions(
    @Req() req: any,

    @Query()
    queryDto: QueryPrescriptionsDto,
  ) {
    return this.prescriptionsService.getDoctorPrescriptions(
      req.user,
      queryDto,
    );
  }


  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.DOCTOR, Role.ADMIN)
  @ApiOkResponse({
    type: PrescriptionResponseDto,
  })
  @Get(':id')
  getDoctorPrescriptionById(
    @Req() req: any,

    @Param('id')
    prescriptionId: string,
  ) {
    return this.prescriptionsService.getDoctorPrescriptionById(
      req.user,
      prescriptionId,
    );
  }
}