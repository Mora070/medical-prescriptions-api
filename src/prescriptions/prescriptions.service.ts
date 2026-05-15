import {
    ForbiddenException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';

import { CreatePrescriptionDto } from './dto/create-prescription.dto';


import { QueryPrescriptionsDto } from './dto/query-prescriptions.dto';

import { generatePrescriptionPdf } from '../common/pdf/prescription-pdf';

@Injectable()
export class PrescriptionsService {
    constructor(
        private prisma: PrismaService,
    ) { }

    private generatePrescriptionCode() {
        const random = Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();

        return `RX-${Date.now()}-${random}`;
    }

    async createPrescription(
        doctorUserId: string,
        createPrescriptionDto: CreatePrescriptionDto,
    ) {
        const doctor = await this.prisma.doctor.findUnique({
            where: {
                userId: doctorUserId,
            },
        });

        if (!doctor) {
            throw new ForbiddenException(
                'Solo los médicos pueden crear prescripciones',
            );
        }

        const patient = await this.prisma.patient.findUnique({
            where: {
                id: createPrescriptionDto.patientId,
            },
        });

        if (!patient) {
            throw new NotFoundException(
                'Paciente no encontrado',
            );
        }

        const prescription =
            await this.prisma.prescription.create({
                data: {
                    code: this.generatePrescriptionCode(),

                    notes: createPrescriptionDto.notes,

                    patientId: patient.id,

                    authorId: doctor.id,

                    items: {
                        create: createPrescriptionDto.items,
                    },
                },

                include: {
                    items: true,

                    patient: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    email: true,
                                    name: true,
                                    role: true,
                                },
                            },
                        },
                    },

                    author: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    email: true,
                                    name: true,
                                    role: true,
                                },
                            },
                        },
                    },
                },
            });

        return prescription;
    }

    async getDoctorPrescriptions(
        user: any,
        queryDto: QueryPrescriptionsDto,
    ) {
        const page = queryDto.page || 1;

        const limit = queryDto.limit || 10;

        const skip = (page - 1) * limit;

        const where: any = {};

        // =========================
        // DOCTOR OWNERSHIP
        // =========================

        if (user.role === 'doctor') {
            const doctor =
                await this.prisma.doctor.findUnique({
                    where: {
                        userId: user.id,
                    },
                });

            if (!doctor) {
                throw new ForbiddenException(
                    'Doctor no encontrado',
                );
            }

            where.authorId = doctor.id;
        }

        // =========================
        // FILTER STATUS
        // =========================

        if (queryDto.status) {
            where.status = queryDto.status;
        }

        // =========================
        // SEARCH
        // =========================

        if (queryDto.search) {
            where.OR = [
                {
                    code: {
                        contains: queryDto.search,

                        mode: 'insensitive',
                    },
                },

                {
                    notes: {
                        contains: queryDto.search,

                        mode: 'insensitive',
                    },
                },

                {
                    items: {
                        some: {
                            name: {
                                contains:
                                    queryDto.search,

                                mode: 'insensitive',
                            },
                        },
                    },
                },
            ];
        }

        const [items, total] =
            await Promise.all([
                this.prisma.prescription.findMany({
                    where,

                    include: {
                        items: true,

                        patient: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        email: true,
                                        name: true,
                                        role: true,
                                        createdAt: true,
                                    },
                                },
                            },
                        },

                        author: {
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        email: true,
                                        name: true,
                                        role: true,
                                        createdAt: true,
                                    },
                                },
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
            data: items,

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
    async getDoctorPrescriptionById(
        user: any,
        prescriptionId: string,
    ) {
        const where: any = {
            id: prescriptionId,
        };

        // =========================
        // DOCTOR OWNERSHIP
        // =========================

        if (user.role === 'doctor') {
            const doctor =
                await this.prisma.doctor.findUnique({
                    where: {
                        userId: user.id,
                    },
                });

            if (!doctor) {
                throw new ForbiddenException(
                    'Doctor no encontrado',
                );
            }

            where.authorId = doctor.id;
        }

        const prescription =
            await this.prisma.prescription.findFirst({
                where,

                include: {
                    items: true,

                    patient: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    email: true,
                                    name: true,
                                    role: true,
                                    createdAt: true,
                                },
                            },
                        },
                    },

                    author: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    email: true,
                                    name: true,
                                    role: true,
                                    createdAt: true,
                                },
                            },
                        },
                    },
                },
            });

        if (!prescription) {
            throw new NotFoundException(
                'Prescripción no encontrada',
            );
        }

        return prescription;
    }


    async getPatientPrescriptions(
        patientUserId: string,

        search?: string,
    ) {
        const patient =
            await this.prisma.patient.findUnique({
                where: {
                    userId: patientUserId,
                },
            });

        if (!patient) {
            throw new ForbiddenException(
                'Solo los pacientes pueden ver estas prescripciones',
            );
        }

        return this.prisma.prescription.findMany({
            where: {
                patientId: patient.id,

                ...(search && {
                    OR: [
                        {
                            code: {
                                contains: search,

                                mode: 'insensitive',
                            },
                        },

                        {
                            notes: {
                                contains: search,

                                mode: 'insensitive',
                            },
                        },

                        {
                            items: {
                                some: {
                                    name: {
                                        contains: search,

                                        mode: 'insensitive',
                                    },
                                },
                            },
                        },
                    ],
                }),
            },

            include: {
                items: true,

                author: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                email: true,
                                name: true,
                                role: true,
                                createdAt: true,
                            },
                        },
                    },
                },
            },

            orderBy: {
                createdAt: 'desc',
            },
        });
    }


    async consumePrescription(
        patientUserId: string,
        prescriptionId: string,
    ) {
        const patient = await this.prisma.patient.findUnique({
            where: {
                userId: patientUserId,
            },
        });

        if (!patient) {
            throw new ForbiddenException(
                'Solo los pacientes pueden consumir prescripciones',
            );
        }

        const prescription =
            await this.prisma.prescription.findFirst({
                where: {
                    id: prescriptionId,
                    patientId: patient.id,
                },
            });

        if (!prescription) {
            throw new NotFoundException(
                'Prescripción no encontrada',
            );
        }

        if (prescription.status === 'consumed') {
            throw new ForbiddenException(
                'La prescripción ya fue consumida',
            );
        }

        return this.prisma.prescription.update({
            where: {
                id: prescription.id,
            },

            data: {
                status: 'consumed',

                consumedAt: new Date(),
            },
        });
    }


async generatePrescriptionPdf(
  patientUserId: string,
  prescriptionId: string,
) {
  const patient = await this.prisma.patient.findUnique({
    where: {
      userId: patientUserId,
    },

    include: {
      user: true,
    },
  });

  if (!patient) {
    throw new ForbiddenException(
      'Solo los pacientes pueden descargar PDFs',
    );
  }

  const prescription =
    await this.prisma.prescription.findFirst({
      where: {
        id: prescriptionId,
        patientId: patient.id,
      },

      include: {
        items: true,

        author: {
          include: {
            user: true,
          },
        },

        patient: {
          include: {
            user: true,
          },
        },
      },
    });

  if (!prescription) {
    throw new NotFoundException(
      'Prescripción no encontrada',
    );
  }

  return generatePrescriptionPdf(
    prescription,
  );
}

}