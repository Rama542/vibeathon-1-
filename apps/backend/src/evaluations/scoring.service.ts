import { Injectable } from '@nestjs/common';
import { StartupStage } from '@prisma/client';

export interface ScoringInput {
  startup: {
    stage: StartupStage;
    metrics: any;
    tractionText: string;
    riskFactors?: any;
  };
  investor?: {
    stagePreferences: any;
    industries: any;
  };
  clarityScore?: number;
}

export interface ScoringResult {
  tractionScore: number;
  stageFitScore: number;
  clarityScore: number;
  riskScore: number;
  totalScore: number;
}

/**
 * Scoring Service - Calculates evaluation scores
 * Formula: Traction (40%) + Stage Fit (30%) + Clarity (20%) + Risk Score (-10%)
 */
@Injectable()
export class ScoringService {
  /**
   * Calculate comprehensive evaluation score
   */
  calculateScore(input: ScoringInput): ScoringResult {
    const tractionScore = this.calculateTractionScore(input.startup);
    const stageFitScore = this.calculateStageFitScore(input.startup, input.investor);
    const clarityScore = input.clarityScore || this.calculateClarityScore(input.startup);
    const riskScore = this.calculateRiskScore(input.startup);

    // Weighted total: Traction (40%) + Stage Fit (30%) + Clarity (20%) + Risk (-10%)
    const totalScore =
      tractionScore * 0.4 + stageFitScore * 0.3 + clarityScore * 0.2 + riskScore * 0.1;

    return {
      tractionScore,
      stageFitScore,
      clarityScore,
      riskScore,
      totalScore: Math.max(0, Math.min(100, totalScore)), // Clamp between 0-100
    };
  }

  /**
   * Calculate traction score based on metrics (0-100)
   */
  private calculateTractionScore(startup: any): number {
    const { stage, metrics } = startup;
    let score = 0;

    switch (stage) {
      case StartupStage.IDEA:
        // Idea stage: partnerships, waitlist
        score += (metrics.partnerships || 0) * 10;
        score += Math.min((metrics.waitlist || 0) / 10, 30);
        break;

      case StartupStage.MVP:
        // MVP stage: users, early revenue
        score += Math.min((metrics.users || 0) / 100, 40);
        score += Math.min((metrics.revenue || 0) / 1000, 30);
        score += (metrics.paidTeams || 0) * 2;
        break;

      case StartupStage.REVENUE:
        // Revenue stage: customers, MRR, growth
        score += Math.min((metrics.customers || 0) * 2, 30);
        score += Math.min((metrics.revenue || 0) / 5000, 40);
        if (metrics.growth) {
          const growthMatch = metrics.growth.match(/(\d+)%/);
          if (growthMatch) {
            score += Math.min(parseInt(growthMatch[1], 10), 30);
          }
        }
        break;

      case StartupStage.GROWTH:
        // Growth stage: scale metrics
        score += Math.min((metrics.users || 0) / 1000, 30);
        score += Math.min((metrics.revenue || 0) / 10000, 40);
        if (metrics.growth) {
          const growthMatch = metrics.growth.match(/(\d+)%/);
          if (growthMatch) {
            score += Math.min(parseInt(growthMatch[1], 10) * 2, 30);
          }
        }
        break;
    }

    return Math.min(score, 100);
  }

  /**
   * Calculate stage fit score (0-100)
   */
  private calculateStageFitScore(startup: any, investor?: any): number {
    if (!investor || !investor.stagePreferences) {
      return 70; // Default neutral score
    }

    const preferences = Array.isArray(investor.stagePreferences)
      ? investor.stagePreferences
      : [];

    // Perfect match
    if (preferences.includes(startup.stage)) {
      return 100;
    }

    // Adjacent stage match
    const stageOrder = [StartupStage.IDEA, StartupStage.MVP, StartupStage.REVENUE, StartupStage.GROWTH];
    const startupIndex = stageOrder.indexOf(startup.stage);
    const hasAdjacentMatch = preferences.some((pref: StartupStage) => {
      const prefIndex = stageOrder.indexOf(pref);
      return Math.abs(prefIndex - startupIndex) === 1;
    });

    if (hasAdjacentMatch) {
      return 60;
    }

    // No match
    return 30;
  }

  /**
   * Calculate clarity score based on completeness (0-100)
   */
  private calculateClarityScore(startup: any): number {
    let score = 0;

    // Check required fields
    if (startup.tractionText && startup.tractionText.length > 20) score += 20;
    if (startup.problemStatement && startup.problemStatement.length > 50) score += 20;
    if (startup.competitiveAdvantage && startup.competitiveAdvantage.length > 30) score += 20;
    if (startup.whyNow && startup.whyNow.length > 30) score += 20;
    if (startup.marketSize && startup.marketSize.TAM) score += 20;

    return score;
  }

  /**
   * Calculate risk score (negative points, 0 to -100)
   */
  private calculateRiskScore(startup: any): number {
    if (!startup.riskFactors) {
      return -10; // Default minor risk
    }

    let totalRisk = 0;
    const risks = startup.riskFactors;

    // Sum up risk weights
    Object.values(risks).forEach((risk: any) => {
      if (risk.weight) {
        totalRisk += risk.weight;
      }
    });

    // Convert to negative score (higher risk = more negative)
    return -Math.min(totalRisk, 100);
  }
}
