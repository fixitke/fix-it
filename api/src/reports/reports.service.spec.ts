import { NotFoundException } from '@nestjs/common';
import { Category, Status } from '@prisma/client';
import { ReportsService } from './reports.service';

// A fake PrismaService: only the methods ReportsService uses, all mocked.
function createPrismaMock() {
  return {
    report: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn((queries: Promise<unknown>[]) => Promise.all(queries)),
  };
}

describe('ReportsService', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: ReportsService;

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new ReportsService(prisma as any);
  });

  describe('create', () => {
    it('saves the report exactly as validated', async () => {
      const dto = {
        title: 'Burst pipe',
        description: 'Water flowing for two days',
        category: Category.WATER,
        location: 'Kahawa West',
      };
      prisma.report.create.mockResolvedValue({ id: 1, ...dto, status: Status.OPEN });

      const result = await service.create(dto);

      expect(prisma.report.create).toHaveBeenCalledWith({ data: dto });
      expect(result.id).toBe(1);
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      prisma.report.findMany.mockResolvedValue([{ id: 1 }]);
      prisma.report.count.mockResolvedValue(42);
    });

    it('applies no filter when none is given, newest first', async () => {
      await service.findAll({ page: 1, limit: 10 });

      expect(prisma.report.findMany).toHaveBeenCalledWith({
        where: {},
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });
    });

    it('filters by category and status when given', async () => {
      await service.findAll({
        category: Category.ROADS,
        status: Status.RESOLVED,
        page: 1,
        limit: 10,
      });

      const where = { category: Category.ROADS, status: Status.RESOLVED };
      expect(prisma.report.findMany).toHaveBeenCalledWith(expect.objectContaining({ where }));
      // The total must use the same filter, or pagination would show the wrong page count.
      expect(prisma.report.count).toHaveBeenCalledWith({ where });
    });

    it('skips the right number of rows for later pages', async () => {
      await service.findAll({ page: 3, limit: 10 });

      expect(prisma.report.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
    });

    it('returns the rows, the total and the page', async () => {
      const result = await service.findAll({ page: 2, limit: 5 });

      expect(result).toEqual({ data: [{ id: 1 }], total: 42, page: 2 });
    });
  });

  describe('findOne', () => {
    it('returns the report when it exists', async () => {
      prisma.report.findUnique.mockResolvedValue({ id: 7 });

      await expect(service.findOne(7)).resolves.toEqual({ id: 7 });
      expect(prisma.report.findUnique).toHaveBeenCalledWith({ where: { id: 7 } });
    });

    it('throws NotFoundException when it does not exist', async () => {
      prisma.report.findUnique.mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('updates only the status of an existing report', async () => {
      prisma.report.findUnique.mockResolvedValue({ id: 3, status: Status.OPEN });
      prisma.report.update.mockResolvedValue({ id: 3, status: Status.RESOLVED });

      const result = await service.updateStatus(3, { status: Status.RESOLVED });

      expect(prisma.report.update).toHaveBeenCalledWith({
        where: { id: 3 },
        data: { status: Status.RESOLVED },
      });
      expect(result.status).toBe(Status.RESOLVED);
    });

    it('throws NotFoundException and does not write when the report is missing', async () => {
      prisma.report.findUnique.mockResolvedValue(null);

      await expect(service.updateStatus(999, { status: Status.RESOLVED })).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.report.update).not.toHaveBeenCalled();
    });
  });
});
