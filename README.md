# Medical Prescriptions API

Backend desarrollado con NestJS + Prisma + PostgreSQL para la gestión de prescripciones médicas.

## Características

- JWT Authentication
- Refresh Tokens
- Role Based Access Control (RBAC)
- Gestión de prescripciones
- Consumo de prescripciones
- Generación de PDFs
- Métricas administrativas
- Swagger Documentation
- Prisma ORM
- PostgreSQL
- Docker support
- E2E Testing con Pactum

---

# Tecnologías

- NestJS
- Prisma ORM
- PostgreSQL
- JWT
- Swagger
- PDFKit
- Docker
- Pactum
- Jest

---

# Instalación

## 1. Clonar proyecto

```bash
git clone <repo-url>
```

---

## 2. Instalar dependencias

```bash
npm install
```

---

## 3. Configurar variables de entorno

Crear archivo:

```bash
.env
```

Ejemplo:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/prescriptions_db?schema=public"

JWT_ACCESS_SECRET=access_secret
JWT_ACCESS_TTL=15m

JWT_REFRESH_SECRET=refresh_secret
JWT_REFRESH_TTL=7d

APP_ORIGIN=http://localhost:3001
```

---

## 4. Ejecutar migraciones

```bash
npx prisma migrate dev
```

---

## 5. Ejecutar seed

```bash
npx prisma db seed
```

---

## 6. Ejecutar proyecto

```bash
npm run start:dev
```

---

## 7. Swagger

Disponible en:

```bash
http://localhost:3000/docs
```

---

# Credenciales Demo

## Admin

```json
{
  "email": "admin@test.com",
  "password": "admin123"
}
```

---

## Doctor

```json
{
  "email": "dr@test.com",
  "password": "doctor123"
}

{
  "email": "dr2@test.com",
  "password": "doctor456"
}
```

---

## Patient

```json
{
  "email": "patient@test.com",
  "password": "patient123"
}

{
  "email": "patient2@test.com",
  "password": "patient456"
}
```

---

# Endpoints principales

## Auth

- POST /api/auth/login
- POST /api/auth/refresh
- GET /api/auth/profile

---

## Prescriptions

- POST /api/prescriptions
- GET /api/prescriptions
- GET /api/prescriptions/:id

---

## Patients

- GET /api/patients/me/prescriptions
- PUT /api/patients/prescriptions/:id/consume
- GET /api/patients/prescriptions/:id/pdf

---

## Admin

- GET /api/admin/metrics
- GET /api/admin/prescriptions

---

# Filtros y paginación

Ejemplo:

```bash
GET /api/prescriptions?page=1&limit=10&status=pending
```

```bash

GET /api/admin/prescriptions?status=pending
```

```bash
GET /api/admin/prescriptions?doctorId=...
```

```bash
GET /api/admin/prescriptions?patientId=...
```

```bash
GET /api/admin/prescriptions?startDate=2026-05-01&endDate=2026-05-31

```

---

## Docker

## Levantar contenedores

```bash
docker compose up --build
```

---

# Tests

## Ejecutar E2E Tests

```bash
npm run test:e2e
```

---

# Arquitectura

```bash
src/
  auth/
  admin/
  common/
  doctors/
  patients/
  prescriptions/
  prisma/
```

# Production

Swagger URL:

https://medical-prescriptions-api-production.up.railway.app/docs
---

# Autor

Prueba técnica desarrollada con NestJS + Prisma - Erick Mora.