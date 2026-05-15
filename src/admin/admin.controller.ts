import {
  Controller,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';

import {
  ApiBearerAuth,
  ApiTags,
} from '@nestjs/swagger';

import { PrismaService } from '../prisma/prisma.service';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

import { RolesGuard } from '../common/guards/roles.guard';

import { Roles } from '../common/decorators/roles.decorator';

import { Role } from '../common/enums/role.enum';

import { QueryAdminPrescriptionsDto } from './dto/query-admin-prescriptions.dto';

@ApiTags('Admin')
@ApiBearerAuth('access-token')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('metrics')
  async getMetrics() {
    const [
      totalPrescriptions,

      pendingPrescriptions,

      consumedPrescriptions,

      totalDoctors,

      totalPatients,
    ] = await Promise.all([
      this.prisma.prescription.count(),

      this.prisma.prescription.count({
        where: {
          status: 'pending',
        },
      }),

      this.prisma.prescription.count({
        where: {
          status: 'consumed',
        },
      }),

      this.prisma.doctor.count(),

      this.prisma.patient.count(),
    ]);

    return {
      totalPrescriptions,

      pendingPrescriptions,

      consumedPrescriptions,

      totalDoctors,

      totalPatients,
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get('prescriptions')
  async getAllPrescriptions(
    @Query()
    queryDto: QueryAdminPrescriptionsDto,
  ) {
    const page = queryDto.page || 1;

    const limit = queryDto.limit || 10;

    const skip = (page - 1) * limit;

    const where: any = {
      AND: [],
    };

    // =========================
    // STATUS
    // =========================

    if (queryDto.status) {
      where.AND.push({
        status: queryDto.status,
      });
    }

    // =========================
    // DOCTOR
    // =========================

    if (queryDto.doctorId) {
      where.AND.push({
        authorId: queryDto.doctorId,
      });
    }

    // =========================
    // PATIENT
    // =========================

    if (queryDto.patientId) {
      where.AND.push({
        patientId: queryDto.patientId,
      });
    }

    // =========================
    // DATES
    // =========================

    if (
      queryDto.startDate ||
      queryDto.endDate
    ) {
      const createdAt: any = {};

      if (queryDto.startDate) {
        createdAt.gte = new Date(
          queryDto.startDate,
        );
      }

      if (queryDto.endDate) {
        createdAt.lte = new Date(
          queryDto.endDate,
        );
      }

      where.AND.push({
        createdAt,
      });
    }

    // =========================
    // SEARCH
    // =========================

    if (queryDto.search) {
      where.AND.push({
        OR: [
          {
            code: {
              contains:
                queryDto.search,

              mode: 'insensitive',
            },
          },

          {
            patient: {
              user: {
                name: {
                  contains:
                    queryDto.search,

                  mode: 'insensitive',
                },
              },
            },
          },

          {
            author: {
              user: {
                name: {
                  contains:
                    queryDto.search,

                  mode: 'insensitive',
                },
              },
            },
          },
        ],
      });
    }

    const [items, total] =
      await Promise.all([
        this.prisma.prescription.findMany({
          where,

          include: {
            items: true,

            patient: {
              include: {
                user: true,
              },
            },

            author: {
              include: {
                user: true,
              },
            },
          },

          orderBy: {
            createdAt: 'desc',
          },

          skip,

          take: limit,
        }),

        this.prisma.prescription.count({
          where,
        }),
      ]);

    return {
      data: items.map(
        (prescription) => ({
          id: prescription.id,

          code: prescription.code,

          status:
            prescription.status,

          notes: prescription.notes,

          createdAt:
            prescription.createdAt,

          consumedAt:
            prescription.consumedAt,

          patient: {
            id: prescription.patient.id,

            name:
              prescription.patient.user
                .name,

            email:
              prescription.patient.user
                .email,
          },

          doctor: {
            id: prescription.author.id,

            name:
              prescription.author.user
                .name,

            email:
              prescription.author.user
                .email,

            specialty:
              prescription.author
                .specialty,
          },

          items:
            prescription.items.map(
              (item) => ({
                id: item.id,

                name: item.name,

                dosage:
                  item.dosage,

                quantity:
                  item.quantity,

                instructions:
                  item.instructions,
              }),
            ),
        }),
      ),

      meta: {
        total,

        page,

        limit,

        totalPages: Math.ceil(
          total / limit,
        ),
      },
    };
  }
}