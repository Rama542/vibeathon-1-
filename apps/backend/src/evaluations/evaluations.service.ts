import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ScoringService } from './scoring.service';

@Injectable()
export class EvaluationsService {
  constructor(
    private prisma: PrismaService,
    private scoringService: ScoringService,
  ) {}

  async createEvaluation(startupId: string, evaluatorId: string, investorId?: string) {
    // Get startup data
    const startup = await this.prisma.startup.findUnique({
      where: { id: startupId },
    });

    if (!startup) {
      throw new Error('Startup not found');
    }

    // Get investor data if provided
    let investor = null;
    if (investorId) {
      investor = await this.prisma.investor.findUnique({
        where: { id: investorId },
      });
    }

    // Calculate scores
    const scores = this.scoringService.calculateScore({
      startup,
      investor,
    });

    // Create evaluation
    return this.prisma.evaluation.create({
      data: {
        startupId,
        evaluatorId,
        investorId,
        tractionScore: scores.tractionScore,
        stageFitScore: scores.stageFitScore,
        clarityScore: scores.clarityScore,
        riskScore: scores.riskScore,
        totalScore: scores.totalScore,
      },
    });
  }

  async recomputeEvaluation(evaluationId: string) {
    const evaluation = await this.prisma.evaluation.findUnique({
      where: { id: evaluationId },
      include: {
        startup: true,
        investor: true,
      },
    });

    if (!evaluation) {
      throw new Error('Evaluation not found');
    }

    // Recalculate scores
    const scores = this.scoringService.calculateScore({
      startup: evaluation.startup,
      investor: evaluation.investor,
    });

    // Update evaluation
    return this.prisma.evaluation.update({
      where: { id: evaluationId },
      data: {
        tractionScore: scores.tractionScore,
        stageFitScore: scores.stageFitScore,
        clarityScore: scores.clarityScore,
        riskScore: scores.riskScore,
        totalScore: scores.totalScore,
        computedAt: new Date(),
      },
    });
  }

  async getEvaluationsByStartup(startupId: string) {
    return this.prisma.evaluation.findMany({
      where: { startupId },
      include: {
        evaluator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        investor: true,
      },
      orderBy: { computedAt: 'desc' },
    });
  }
}
