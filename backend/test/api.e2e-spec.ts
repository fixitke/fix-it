import { INestApplication, ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { HttpErrorFilter } from '../src/common/http-error.filter';
import { PrismaService } from '../src/prisma/prisma.service';

const ADMIN = { email: 'admin@fixit.com', password: 'Admin-Pass-123' };

const validReport = {
  title: 'Burst pipe on Mwito Road',
  description: 'Water has been flowing onto the road for two days.',
  category: 'WATER',
  location: 'Kahawa West',
};

// A small in-memory stand-in for the database, so these tests need no Postgres.
function createFakePrisma(adminPasswordHash: string) {
  const reports: any[] = [];
  let nextId = 1;

  const matches = (r: any, where: any = {}) =>
    (!where.category || r.category === where.category) &&
    (!where.status || r.status === where.status);

  const countBy = (field: 'category' | 'status') => {
    const counts = new Map<string, number>();
    reports.forEach((r) => counts.set(r[field], (counts.get(r[field]) ?? 0) + 1));
    return [...counts].map(([value, n]) => ({ [field]: value, _count: { _all: n } }));
  };

  return {
    $connect: async () => undefined,
    $transaction: (queries: Promise<unknown>[]) => Promise.all(queries),
    user: {
      findUnique: async ({ where }: any) =>
        where.email === ADMIN.email
          ? { id: 1, email: ADMIN.email, passwordHash: adminPasswordHash, role: 'ADMIN' }
          : null,
    },
    report: {
      create: async ({ data }: any) => {
        const report = {
          id: nextId,
          status: 'OPEN',
          latitude: null,
          longitude: null,
          photoUrl: null,
          createdAt: new Date(Date.now() + nextId), // later reports sort first
          ...data,
        };
        nextId += 1;
        reports.push(report);
        return report;
      },
      findMany: async ({ where, skip, take }: any) =>
        reports
          .filter((r) => matches(r, where))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(skip, skip + take),
      count: async ({ where }: any) => reports.filter((r) => matches(r, where)).length,
      findUnique: async ({ where }: any) => reports.find((r) => r.id === where.id) ?? null,
      update: async ({ where, data }: any) => {
        const report = reports.find((r) => r.id === where.id);
        Object.assign(report, data);
        return report;
      },
      groupBy: async ({ by }: any) => countBy(by[0]),
    },
  };
}

describe('FixIt API (e2e)', () => {
  let app: INestApplication<App>;
  let jwt: JwtService;
  let adminToken: string;
  let adminPasswordHash: string;

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret-for-e2e';
    adminPasswordHash = await bcrypt.hash(ADMIN.password, 4);
  });

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(createFakePrisma(adminPasswordHash))
      .compile();

    app = moduleRef.createNestApplication();
    // Same setup as src/main.ts
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new HttpErrorFilter());
    await app.init();

    jwt = app.get(JwtService);
    const login = await request(app.getHttpServer()).post('/api/auth/login').send(ADMIN);
    adminToken = login.body.token;
  });

  afterEach(async () => {
    await app.close();
  });

  describe('creating a report', () => {
    it('lets anyone submit a valid report, with status OPEN', async () => {
      const res = await request(app.getHttpServer()).post('/api/reports').send(validReport).expect(201);

      expect(res.body).toMatchObject({ ...validReport, status: 'OPEN' });
      expect(res.body.id).toEqual(expect.any(Number));
    });

    it('rejects a title that is too short, using the { message, statusCode } format', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/reports')
        .send({ ...validReport, title: 'Hi' })
        .expect(400);

      expect(res.body).toEqual({
        message: 'Title must be between 5 and 100 characters',
        statusCode: 400,
      });
    });

    it('rejects an unknown category', async () => {
      await request(app.getHttpServer())
        .post('/api/reports')
        .send({ ...validReport, category: 'POTHOLES' })
        .expect(400);
    });

    it('ignores fields a visitor should not control, such as status', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/reports')
        .send({ ...validReport, status: 'RESOLVED' })
        .expect(201);

      expect(res.body.status).toBe('OPEN');
    });
  });

  describe('reading reports', () => {
    it('lists reports with paging and filters', async () => {
      const server = app.getHttpServer();
      await request(server).post('/api/reports').send(validReport);
      await request(server).post('/api/reports').send({ ...validReport, category: 'WASTE' });
      await request(server).post('/api/reports').send({ ...validReport, category: 'WASTE' });

      const all = await request(server).get('/api/reports?limit=2&page=1').expect(200);
      expect(all.body.total).toBe(3);
      expect(all.body.data).toHaveLength(2);
      expect(all.body.page).toBe(1);

      const waste = await request(server).get('/api/reports?category=WASTE').expect(200);
      expect(waste.body.total).toBe(2);
    });

    it('rejects a page size above 50', async () => {
      await request(app.getHttpServer()).get('/api/reports?limit=500').expect(400);
    });

    it('returns 404 for a report that does not exist', async () => {
      const res = await request(app.getHttpServer()).get('/api/reports/9999').expect(404);

      expect(res.body).toEqual({ message: 'Report not found', statusCode: 404 });
    });

    it('returns 400 when the id is not a number', async () => {
      await request(app.getHttpServer()).get('/api/reports/abc').expect(400);
    });

    it('reports stats with every category and status present', async () => {
      await request(app.getHttpServer()).post('/api/reports').send(validReport);

      const res = await request(app.getHttpServer()).get('/api/stats').expect(200);

      expect(res.body.total).toBe(1);
      expect(res.body.byStatus).toEqual({ OPEN: 1, IN_PROGRESS: 0, RESOLVED: 0 });
      expect(Object.keys(res.body.byCategory)).toHaveLength(5);
    });
  });

  describe('admin login', () => {
    it('returns a token and the user for correct credentials', async () => {
      const res = await request(app.getHttpServer()).post('/api/auth/login').send(ADMIN).expect(200);

      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual({ id: 1, email: ADMIN.email, role: 'ADMIN' });
      expect(JSON.stringify(res.body)).not.toContain('passwordHash');
    });

    it('rejects a wrong password and an unknown email with the same message', async () => {
      const wrongPassword = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: ADMIN.email, password: 'not-the-password' })
        .expect(401);
      const unknownEmail = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: 'nobody@fixit.com', password: ADMIN.password })
        .expect(401);

      expect(wrongPassword.body).toEqual({ message: 'Invalid email or password', statusCode: 401 });
      expect(unknownEmail.body).toEqual(wrongPassword.body);
    });
  });

  describe('changing a report status (admin only)', () => {
    let reportId: number;

    beforeEach(async () => {
      const created = await request(app.getHttpServer()).post('/api/reports').send(validReport);
      reportId = created.body.id;
    });

    const patchStatus = (status: string) =>
      request(app.getHttpServer()).patch(`/api/reports/${reportId}/status`).send({ status });

    it('rejects a request with no token (401)', async () => {
      await patchStatus('RESOLVED').expect(401);
    });

    it('rejects a token that is not valid (401)', async () => {
      await patchStatus('RESOLVED').set('Authorization', 'Bearer not.a.real.token').expect(401);
    });

    it('rejects a logged-in user who is not an admin (403)', async () => {
      const citizenToken = await jwt.signAsync({ sub: 2, email: 'citizen@example.com', role: 'CITIZEN' });

      const res = await patchStatus('RESOLVED')
        .set('Authorization', `Bearer ${citizenToken}`)
        .expect(403);

      expect(res.body).toEqual({ message: 'Admins only', statusCode: 403 });
    });

    it('does not change the report when the request is rejected', async () => {
      await patchStatus('RESOLVED').expect(401);

      const report = await request(app.getHttpServer()).get(`/api/reports/${reportId}`).expect(200);
      expect(report.body.status).toBe('OPEN');
    });

    it('lets an admin change the status', async () => {
      const res = await patchStatus('IN_PROGRESS')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.status).toBe('IN_PROGRESS');
      const report = await request(app.getHttpServer()).get(`/api/reports/${reportId}`);
      expect(report.body.status).toBe('IN_PROGRESS');
    });

    it('rejects an invalid status value (400)', async () => {
      await patchStatus('DONE').set('Authorization', `Bearer ${adminToken}`).expect(400);
    });

    it('returns 404 for a report that does not exist', async () => {
      await request(app.getHttpServer())
        .patch('/api/reports/9999/status')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'RESOLVED' })
        .expect(404);
    });
  });
});
