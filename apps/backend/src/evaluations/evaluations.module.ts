import { Module } from '@nestjs/common';
import { EvaluationsService } from './evaluations.service';
import { EvaluationsController } from './evaluations.controller';
import { ScoringService } from './scoring.service';

@Module({
  providers: [EvaluationsService, ScoringService],
  controllers: [EvaluationsController],
  exports: [EvaluationsService, ScoringService],
})
export class EvaluationsModule {}
