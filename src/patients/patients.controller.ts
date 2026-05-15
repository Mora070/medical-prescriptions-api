import {
  Controller,
  Get,
  Req,
  UseGuards,
  Put,
  Param,
  Body,
  Res,
  Query,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../common/guards/roles.guard';

import { Roles } from '../common/decorators/roles.decorator';

import { Role } from '../common/enums/role.enum';

import type { Response } from 'express';

import { PrescriptionsService } from '../prescriptions/prescriptions.service';

import { ConsumePrescriptionDto } from '../prescriptions/dto/consume-prescription.dto';

import { PrismaService } from '../prisma/prisma.service';

import { PatientListResponseDto } from './dto/patient-list.response.dto';

@ApiTags('Patients')
@ApiBearerAuth('access-token')
@Controller('patients')
export class PatientsController {
  constructor(
    private readonly prescriptionsService: PrescriptionsService,

    private readonly prisma: PrismaService,
  ) {}

  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(Role.PATIENT)
  @Get('me/prescriptions')
  getMyPrescriptions(
    @Req() req: any,

    @Query('search')
    search?: string,
  ) {
    return this.prescriptionsService.getPatientPrescriptions(
      req.user.id,

      search,
    );
  }

  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(
    Role.DOCTOR,
    Role.ADMIN,
  )
  @ApiOkResponse({
    type: [PatientListResponseDto],
  })
  @Get()
  async getPatients() {
    const patients =
      await this.prisma.patient.findMany({
        include: {
          user: true,
        },

        orderBy: {
          createdAt: 'desc',
        },
      });

    return patients.map(
      (patient) => ({
        id: patient.id,

        name: patient.user.name,

        email: patient.user.email,
      }),
    );
  }

  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(Role.PATIENT)
  @Put(
    'prescriptions/:id/consume',
  )
  consumePrescription(
    @Req() req: any,

    @Param('id')
    prescriptionId: string,

    @Body()
    consumePrescriptionDto: ConsumePrescriptionDto,
  ) {
    return this.prescriptionsService.consumePrescription(
      req.user.id,

      prescriptionId,
    );
  }

  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(Role.PATIENT)
  @Get('prescriptions/:id/pdf')
  async downloadPrescriptionPdf(
    @Req() req: any,

    @Param('id')
    prescriptionId: string,

    @Res()
    res: Response,
  ) {
    const pdfBuffer =
      await this.prescriptionsService.generatePrescriptionPdf(
        req.user.id,

        prescriptionId,
      );

    res.set({
      'Content-Type':
        'application/pdf',

      'Content-Disposition': `attachment; filename=prescription-${prescriptionId}.pdf`,
    });

    res.end(pdfBuffer);
  }
}