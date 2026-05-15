import {
  PrismaClient,
  Role,
  PrescriptionStatus,
} from '@prisma/client';

import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // =========================
  // PASSWORDS
  // =========================

  const adminPassword = await bcrypt.hash(
    'admin123',
    10,
  );

  const doctorPassword = await bcrypt.hash(
    'doctor123',
    10,
  );

  const patientPassword = await bcrypt.hash(
    'patient123',
    10,
  );

  const doctor2Password = await bcrypt.hash('doctor456', 10);
  const patient2Password = await bcrypt.hash('patient456', 10);

  // =========================
  // ADMIN
  // =========================

  await prisma.user.upsert({
    where: {
      email: 'admin@test.com',
    },

    update: {},

    create: {
      email: 'admin@test.com',
      password: adminPassword,
      name: 'Administrador',
      role: Role.admin,
    },
  });

  // =========================
  // DOCTOR USER
  // =========================

  const doctorUser = await prisma.user.upsert({
    where: {
      email: 'dr@test.com',
    },

    update: {},

    create: {
      email: 'dr@test.com',
      password: doctorPassword,
      name: 'Dr. House',
      role: Role.doctor,
    },
  });


    const doctorUser2 = await prisma.user.upsert({
    where: { email: 'dr2@test.com' },
    update: {},
    create: {
      email: 'dr2@test.com',
      password: doctor2Password,
      name: 'Dra. Wilson',
      role: Role.doctor,
    },
  });

  // =========================
  // DOCTOR PROFILE
  // =========================

  const doctor = await prisma.doctor.upsert({
    where: {
      userId: doctorUser.id,
    },

    update: {},

    create: {
      userId: doctorUser.id,
      specialty: 'Medicina General',
    },
  });


    const doctor2 = await prisma.doctor.upsert({
    where: { userId: doctorUser2.id },
    update: {},
    create: {
      userId: doctorUser2.id,
      specialty: 'Pediatría',
    },
  });

  // =========================
  // PATIENT USER
  // =========================

  const patientUser = await prisma.user.upsert({
    where: {
      email: 'patient@test.com',
    },

    update: {},

    create: {
      email: 'patient@test.com',
      password: patientPassword,
      name: 'Juan Paciente',
      role: Role.patient,
    },
  });


    const patientUser2 = await prisma.user.upsert({
    where: { email: 'patient2@test.com' },
    update: {},
    create: {
      email: 'patient2@test.com',
      password: patient2Password,
      name: 'Maria Paciente',
      role: Role.patient,
    },
  });

  // =========================
  // PATIENT PROFILE
  // =========================

  const patient = await prisma.patient.upsert({
    where: {
      userId: patientUser.id,
    },

    update: {},

    create: {
      userId: patientUser.id,
    },
  });

    const patient2 = await prisma.patient.upsert({
    where: { userId: patientUser2.id },
    update: {},
    create: { userId: patientUser2.id },
  });

  // =========================
  // SAMPLE PRESCRIPTIONS
  // =========================

  const samplePrescriptions = [
    {
      code: 'RX-DEMO-001',
      status: PrescriptionStatus.pending,
      notes: 'Tomar con abundante agua',

      items: [
        {
          name: 'Amoxicilina 500mg',
          dosage: '1 c/8h',
          quantity: 15,
          instructions: 'Después de comer',
        },
      ],
    },

    {
      code: 'RX-DEMO-002',
      status: PrescriptionStatus.consumed,
      notes: 'Reposo por 3 días',
      consumedAt: new Date(),

      items: [
        {
          name: 'Ibuprofeno',
          dosage: '1 c/12h',
          quantity: 10,
          instructions: 'Después de comer',
        },
      ],
    },

    {
      code: 'RX-DEMO-003',
      status: PrescriptionStatus.pending,

      items: [
        {
          name: 'Acetaminofén',
          dosage: '500mg',
          quantity: 8,
        },
      ],
    },

    {
      code: 'RX-DEMO-004',
      status: PrescriptionStatus.consumed,
      consumedAt: new Date(),

      items: [
        {
          name: 'Vitamina C',
          dosage: '1 diaria',
          quantity: 30,
        },
      ],
    },

    {
      code: 'RX-DEMO-005',
      status: PrescriptionStatus.pending,

      items: [
        {
          name: 'Loratadina',
          dosage: '1 diaria',
          quantity: 5,
        },
      ],
    },

    {
      code: 'RX-DEMO-006',
      status: PrescriptionStatus.pending,
      notes: 'Evitar bebidas frías',

      items: [
        {
          name: 'Azitromicina',
          dosage: '500mg',
          quantity: 3,
          instructions: 'Una diaria',
        },
      ],
    },

    {
      code: 'RX-DEMO-007',
      status: PrescriptionStatus.consumed,
      consumedAt: new Date(),

      items: [
        {
          name: 'Omeprazol',
          dosage: '20mg',
          quantity: 14,
          instructions: 'Antes del desayuno',
        },
      ],
    },

    {
      code: 'RX-DEMO-008',
      status: PrescriptionStatus.pending,

      items: [
        {
          name: 'Cetirizina',
          dosage: '10mg',
          quantity: 7,
        },
      ],
    },

    {
      code: 'RX-DEMO-009',
      status: PrescriptionStatus.consumed,
      consumedAt: new Date(),

      items: [
        {
          name: 'Diclofenaco',
          dosage: '50mg',
          quantity: 6,
          instructions: 'Cada 12 horas',
        },
      ],
    },

    {
      code: 'RX-DEMO-010',
      status: PrescriptionStatus.pending,
      notes: 'Control médico en 5 días',

      items: [
        {
          name: 'Naproxeno',
          dosage: '550mg',
          quantity: 10,
          instructions: 'Después de almuerzo',
        },
      ],
    },


  ];

  // =========================
  // CREATE SAMPLE PRESCRIPTIONS
  // =========================

  for (const prescription of samplePrescriptions) {
    const existingPrescription =
      await prisma.prescription.findUnique({
        where: {
          code: prescription.code,
        },
      });

    if (!existingPrescription) {
      await prisma.prescription.create({
        data: {
          code: prescription.code,

          status: prescription.status,

          notes: prescription.notes,

          consumedAt:
            prescription.consumedAt,

          patientId: patient.id,

          authorId: doctor.id,

          items: {
            create: prescription.items,
          },
        },
      });
    }
  }

  // =========================
  // EXTRA PRESCRIPTION (doctor2 + patient2)
  // =========================
  const extraPrescriptionCode = 'RX-DEMO-011';
  const existingExtra = await prisma.prescription.findUnique({
    where: { code: extraPrescriptionCode },
  });

  if (!existingExtra) {
    await prisma.prescription.create({
      data: {
        code: extraPrescriptionCode,
        status: PrescriptionStatus.pending,
        notes: 'Control pediátrico en 7 días',
        patientId: patient2.id,
        authorId: doctor2.id,
        items: {
          create: [
            {
              name: 'Paracetamol jarabe',
              dosage: '5ml cada 8h',
              quantity: 1,
              instructions: 'Agitar antes de usar',
            },
          ],
        },
      },
    });
  }

  console.log(
    'Seed ejecutado correctamente',
  );
}

main()
  .catch((error) => {
    console.error(error);

    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });