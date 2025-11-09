import { Test, TestingModule } from '@nestjs/testing';
import { ScoringService } from './scoring.service';
import { StartupStage } from '@prisma/client';

describe('ScoringService', () => {
  let service: ScoringService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ScoringService],
    }).compile();

    service = module.get<ScoringService>(ScoringService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('calculateScore', () => {
    it('should calculate score for MVP stage startup', () => {
      const input = {
        startup: {
          stage: StartupStage.MVP,
          metrics: {
            users: 5000,
            revenue: 15000,
          },
          tractionText: '5,000 beta users, 200 paying customers',
          riskFactors: {
            regulatory: { weight: 30, description: 'FDA approval required' },
          },
        },
      };

      const result = service.calculateScore(input);

      expect(result.tractionScore).toBeGreaterThan(0);
      expect(result.stageFitScore).toBeGreaterThan(0);
      expect(result.clarityScore).toBeGreaterThan(0);
      expect(result.riskScore).toBeLessThan(0);
      expect(result.totalScore).toBeGreaterThanOrEqual(0);
      expect(result.totalScore).toBeLessThanOrEqual(100);
    });

    it('should give higher traction score for revenue stage with good metrics', () => {
      const input = {
        startup: {
          stage: StartupStage.REVENUE,
          metrics: {
            customers: 15,
            revenue: 120000,
            growth: '40% MoM',
          },
          tractionText: '15 enterprise customers, $120K MRR',
        },
      };

      const result = service.calculateScore(input);

      expect(result.tractionScore).toBeGreaterThan(70);
    });

    it('should calculate stage fit score correctly', () => {
      const input = {
        startup: {
          stage: StartupStage.MVP,
          metrics: {},
          tractionText: 'Test',
        },
        investor: {
          stagePreferences: [StartupStage.MVP, StartupStage.REVENUE],
          industries: ['Healthcare'],
        },
      };

      const result = service.calculateScore(input);

      expect(result.stageFitScore).toBe(100); // Perfect match
    });

    it('should apply risk penalty correctly', () => {
      const inputWithRisk = {
        startup: {
          stage: StartupStage.IDEA,
          metrics: {},
          tractionText: 'Test',
          riskFactors: {
            execution: { weight: 35, description: 'No product launched' },
            sales: { weight: 25, description: 'Long sales cycles' },
          },
        },
      };

      const result = service.calculateScore(inputWithRisk);

      expect(result.riskScore).toBeLessThan(-50);
    });

    it('should ensure total score is clamped between 0-100', () => {
      const input = {
        startup: {
          stage: StartupStage.IDEA,
          metrics: {},
          tractionText: 'Test',
          riskFactors: {
            major: { weight: 100, description: 'Critical risk' },
          },
        },
      };

      const result = service.calculateScore(input);

      expect(result.totalScore).toBeGreaterThanOrEqual(0);
      expect(result.totalScore).toBeLessThanOrEqual(100);
    });
  });
});
