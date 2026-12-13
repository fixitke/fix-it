import { Category, Status } from '@prisma/client';
import { StatsService } from './stats.service';

function createService(
  categoryRows: { category: Category; _count: { _all: number } }[],
  statusRows: { status: Status; _count: { _all: number } }[],
) {
  const prisma = {
    report: {
      // StatsService calls groupBy twice: first by category, then by status.
      groupBy: jest.fn().mockResolvedValueOnce(categoryRows).mockResolvedValueOnce(statusRows),
    },
  };
  return new StatsService(prisma as any);
}

describe('StatsService', () => {
  it('returns every category and status with 0 when there are no reports', async () => {
    const stats = await createService([], []).getStats();

    expect(stats.total).toBe(0);
    expect(stats.byCategory).toEqual({ WATER: 0, WASTE: 0, FLOODING: 0, ROADS: 0, OTHER: 0 });
    expect(stats.byStatus).toEqual({ OPEN: 0, IN_PROGRESS: 0, RESOLVED: 0 });
  });

  it('fills in the counts it has and keeps zeros for the rest', async () => {
    const stats = await createService(
      [
        { category: Category.WATER, _count: { _all: 5 } },
        { category: Category.ROADS, _count: { _all: 2 } },
      ],
      [
        { status: Status.OPEN, _count: { _all: 4 } },
        { status: Status.RESOLVED, _count: { _all: 3 } },
      ],
    ).getStats();

    expect(stats.byCategory.WATER).toBe(5);
    expect(stats.byCategory.ROADS).toBe(2);
    expect(stats.byCategory.WASTE).toBe(0);
    expect(stats.byStatus).toEqual({ OPEN: 4, IN_PROGRESS: 0, RESOLVED: 3 });
  });

  it('computes the total from the status counts', async () => {
    const stats = await createService(
      [],
      [
        { status: Status.OPEN, _count: { _all: 4 } },
        { status: Status.IN_PROGRESS, _count: { _all: 1 } },
        { status: Status.RESOLVED, _count: { _all: 3 } },
      ],
    ).getStats();

    expect(stats.total).toBe(8);
  });
});
