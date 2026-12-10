import { Injectable } from '@nestjs/common';
import { Category, Status } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatsService {
  constructor(private prisma: PrismaService) {}

  async getStats() {
    const [categoryRows, statusRows] = await Promise.all([
      this.prisma.report.groupBy({ by: ['category'], _count: { _all: true } }),
      this.prisma.report.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);

    // Start every key at 0 so the frontend always gets the full set
    const byCategory = Object.fromEntries(
      Object.values(Category).map((c) => [c, 0]),
    ) as Record<Category, number>;
    const byStatus = Object.fromEntries(
      Object.values(Status).map((s) => [s, 0]),
    ) as Record<Status, number>;

    categoryRows.forEach((r) => (byCategory[r.category] = r._count._all));
    statusRows.forEach((r) => (byStatus[r.status] = r._count._all));

    const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

    return { byCategory, byStatus, total };
  }
}