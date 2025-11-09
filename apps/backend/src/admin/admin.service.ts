import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  /**
   * Get dashboard metrics
   */
  async getDashboardMetrics() {
    const [
      totalUsers,
      totalStartups,
      totalInvestors,
      totalConversations,
      conversationsToday,
      avgEvaluationScore,
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.startup.count(),
      this.prisma.investor.count(),
      this.prisma.conversation.count(),
      this.prisma.conversation.count({
        where: {
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
      this.prisma.evaluation.aggregate({
        _avg: {
          totalScore: true,
        },
      }),
    ]);

    // Conversations per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const conversationsByDay = await this.prisma.$queryRaw`
      SELECT DATE(created_at) as date, COUNT(*) as count
      FROM "Conversation"
      WHERE created_at >= ${sevenDaysAgo}
      GROUP BY DATE(created_at)
      ORDER BY date ASC
    `;

    return {
      totalUsers,
      totalStartups,
      totalInvestors,
      totalConversations,
      conversationsToday,
      avgEvaluationScore: avgEvaluationScore._avg.totalScore || 0,
      conversationsByDay,
    };
  }

  /**
   * Get all users with pagination
   */
  async getUsers(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          createdAt: true,
          oauthProvider: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get all conversations with pagination
   */
  async getConversations(page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [conversations, total] = await Promise.all([
      this.prisma.conversation.findMany({
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          messages: {
            take: 1,
            orderBy: { timestamp: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.conversation.count(),
    ]);

    return {
      data: conversations,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get system prompt
   */
  async getSystemPrompt() {
    const config = await this.prisma.systemConfig.findUnique({
      where: { key: 'SYSTEM_PROMPT' },
    });

    return config?.value || '';
  }

  /**
   * Update system prompt
   */
  async updateSystemPrompt(prompt: string) {
    return this.prisma.systemConfig.upsert({
      where: { key: 'SYSTEM_PROMPT' },
      update: { value: prompt },
      create: { key: 'SYSTEM_PROMPT', value: prompt },
    });
  }

  /**
   * Delete user and all associated data
   */
  async deleteUser(userId: string) {
    await this.prisma.user.delete({
      where: { id: userId },
    });

    return { message: 'User and all associated data deleted successfully' };
  }

  /**
   * Get audit logs
   */
  async getAuditLogs(page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        skip,
        take: limit,
        include: {
          actor: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.count(),
    ]);

    return {
      data: logs,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Create audit log
   */
  async createAuditLog(action: string, actorId: string, meta: any = {}) {
    return this.prisma.auditLog.create({
      data: {
        action,
        actorId,
        meta,
      },
    });
  }
}
