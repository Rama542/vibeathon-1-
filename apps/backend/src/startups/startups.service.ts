import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StartupStage, Prisma } from '@prisma/client';

@Injectable()
export class StartupsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: {
    industry?: string;
    stage?: StartupStage;
    geography?: string;
    minAsking?: number;
    maxAsking?: number;
    page?: number;
    limit?: number;
  }) {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const where: Prisma.StartupWhereInput = {};

    if (filters?.industry) {
      where.industry = { contains: filters.industry, mode: 'insensitive' };
    }
    if (filters?.stage) {
      where.stage = filters.stage;
    }
    if (filters?.geography) {
      where.geography = { contains: filters.geography, mode: 'insensitive' };
    }
    if (filters?.minAsking) {
      where.askingAmount = { ...where.askingAmount, gte: filters.minAsking };
    }
    if (filters?.maxAsking) {
      where.askingAmount = { ...where.askingAmount, lte: filters.maxAsking };
    }

    const [startups, total] = await Promise.all([
      this.prisma.startup.findMany({
        where,
        skip,
        take: limit,
        include: {
          founder: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          evaluations: {
            orderBy: { computedAt: 'desc' },
            take: 1,
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.startup.count({ where }),
    ]);

    return {
      data: startups,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const startup = await this.prisma.startup.findUnique({
      where: { id },
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        evaluations: {
          orderBy: { computedAt: 'desc' },
          take: 5,
        },
      },
    });

    if (!startup) {
      throw new NotFoundException('Startup not found');
    }

    return startup;
  }

  async create(founderId: string, data: any) {
    return this.prisma.startup.create({
      data: {
        ...data,
        founderId,
      },
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async update(id: string, userId: string, data: any) {
    // Check ownership
    const startup = await this.prisma.startup.findUnique({ where: { id } });
    if (!startup) {
      throw new NotFoundException('Startup not found');
    }
    if (startup.founderId !== userId) {
      throw new ForbiddenException('You can only update your own startups');
    }

    return this.prisma.startup.update({
      where: { id },
      data,
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async delete(id: string, userId: string) {
    // Check ownership
    const startup = await this.prisma.startup.findUnique({ where: { id } });
    if (!startup) {
      throw new NotFoundException('Startup not found');
    }
    if (startup.founderId !== userId) {
      throw new ForbiddenException('You can only delete your own startups');
    }

    await this.prisma.startup.delete({ where: { id } });
    return { message: 'Startup deleted successfully' };
  }

  async getTopPicks(limit: number = 3) {
    const startups = await this.prisma.startup.findMany({
      include: {
        founder: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        evaluations: {
          orderBy: { computedAt: 'desc' },
          take: 1,
        },
      },
    });

    // Sort by traction score
    const sorted = startups
      .filter((s) => s.evaluations.length > 0)
      .sort((a, b) => {
        const scoreA = a.evaluations[0]?.tractionScore || 0;
        const scoreB = b.evaluations[0]?.tractionScore || 0;
        return scoreB - scoreA;
      })
      .slice(0, limit);

    return sorted;
  }
}
