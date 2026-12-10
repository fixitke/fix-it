import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';
import { QueryReportsDto } from './dto/query-reports.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateReportDto) {
    return this.prisma.report.create({ data: dto });
  }

  async findAll(q: QueryReportsDto) {
    const where = {
      ...(q.category && { category: q.category }),
      ...(q.status && { status: q.status }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.report.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.report.count({ where }),
    ]);

    return { data, total, page: q.page };
  }

  async findOne(id: number) {
    const report = await this.prisma.report.findUnique({ where: { id } });
    if (!report) throw new NotFoundException('Report not found');
    return report;
  }

  async updateStatus(id: number, dto: UpdateStatusDto) {
    await this.findOne(id); // throws 404 if it doesn't exist
    return this.prisma.report.update({
      where: { id },
      data: { status: dto.status },
    });
  }
}