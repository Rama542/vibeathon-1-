import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EvaluationsService } from './evaluations.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('evaluations')
@Controller('evaluations')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EvaluationsController {
  constructor(private evaluationsService: EvaluationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create evaluation for a startup' })
  async create(@Body() body: { startupId: string; evaluatorId: string; investorId?: string }) {
    return this.evaluationsService.createEvaluation(
      body.startupId,
      body.evaluatorId,
      body.investorId,
    );
  }

  @Post(':id/recompute')
  @ApiOperation({ summary: 'Recompute evaluation scores' })
  async recompute(@Param('id') id: string) {
    return this.evaluationsService.recomputeEvaluation(id);
  }

  @Get('startup/:startupId')
  @ApiOperation({ summary: 'Get evaluations for a startup' })
  async getByStartup(@Param('startupId') startupId: string) {
    return this.evaluationsService.getEvaluationsByStartup(startupId);
  }
}
