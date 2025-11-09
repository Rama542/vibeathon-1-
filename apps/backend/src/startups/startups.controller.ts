import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { StartupsService } from './startups.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { StartupStage } from '@prisma/client';

@ApiTags('startups')
@Controller('startups')
export class StartupsController {
  constructor(private startupsService: StartupsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all startups with filters' })
  @ApiQuery({ name: 'industry', required: false })
  @ApiQuery({ name: 'stage', required: false, enum: StartupStage })
  @ApiQuery({ name: 'geography', required: false })
  @ApiQuery({ name: 'minAsking', required: false, type: Number })
  @ApiQuery({ name: 'maxAsking', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(@Query() query: any) {
    return this.startupsService.findAll({
      industry: query.industry,
      stage: query.stage,
      geography: query.geography,
      minAsking: query.minAsking ? parseFloat(query.minAsking) : undefined,
      maxAsking: query.maxAsking ? parseFloat(query.maxAsking) : undefined,
      page: query.page ? parseInt(query.page, 10) : undefined,
      limit: query.limit ? parseInt(query.limit, 10) : undefined,
    });
  }

  @Get('top-picks')
  @ApiOperation({ summary: 'Get top 3 startups by traction score' })
  async getTopPicks() {
    return this.startupsService.getTopPicks(3);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get startup by ID' })
  async findOne(@Param('id') id: string) {
    return this.startupsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new startup' })
  async create(@Request() req, @Body() body: any) {
    return this.startupsService.create(req.user.id, body);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update startup' })
  async update(@Param('id') id: string, @Request() req, @Body() body: any) {
    return this.startupsService.update(id, req.user.id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete startup' })
  async delete(@Param('id') id: string, @Request() req) {
    return this.startupsService.delete(id, req.user.id);
  }
}
