import { Test } from '@nestjs/testing';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import * as pactum from 'pactum';
import { AppModule } from '../src/app.module';

describe('App E2E', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
      }),
    );

    app.setGlobalPrefix('api');

    await app.init();
    await app.listen(3333);

    pactum.request.setBaseUrl('http://localhost:3333');
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Auth', () => {
    it('should login successfully', async () => {
      await pactum
        .spec()
        .post('/api/auth/login')
        .withBody({
          email: 'admin@test.com',
          password: 'admin123',
        })
        .expectStatus(201)
        .expectJsonLike({
          accessToken: /.+/,
          refreshToken: /.+/,
        });
    });

    it('should get profile with token', async () => {
      const loginResponse = await pactum
        .spec()
        .post('/api/auth/login')
        .withBody({
          email: 'admin@test.com',
          password: 'admin123',
        });

      const accessToken = loginResponse.body.accessToken;

      await pactum
        .spec()
        .get('/api/auth/profile')
        .withHeaders({
          Authorization: `Bearer ${accessToken}`,
        })
        .expectStatus(200)
        .expectJsonLike({
          email: 'admin@test.com',
          role: 'admin',
        });
    });
  });

  describe('Prescriptions', () => {
    let doctorToken: string;

    beforeAll(async () => {
      const response = await pactum
        .spec()
        .post('/api/auth/login')
        .withBody({
          email: 'dr@test.com',
          password: 'doctor123',
        });

      doctorToken = response.body.accessToken;
    });

    it('should create prescription', async () => {
      await pactum
        .spec()
        .post('/api/prescriptions')
        .withHeaders({
          Authorization: `Bearer ${doctorToken}`,
        })
        .withBody({
          patientId: 'cmp4rbouf0006u3ecuollmrf1',
          notes: 'Test e2e',
          items: [
            {
              name: 'Ibuprofeno',
              dosage: '1 c/12h',
              quantity: 10,
              instructions: 'Después de comer',
            },
          ],
        })
        .expectStatus(201)
        .expectJsonLike({
          status: 'pending',
        });
    });
  });

});
