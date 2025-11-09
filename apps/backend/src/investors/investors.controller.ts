import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InvestorsService } from './investors.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('investors')
@Controller('investors')
export class InvestorsController {
  constructor(private investorsService: InvestorsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all investors' })
  async findAll(@Query() query: any) {
    return this.investorsService.findAll(query);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my investor profile' })
  async getMyProfile(@Request() req) {
    return this.investorsService.findByUserId(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get investor by ID' })
  async findOne(@Param('id') id: string) {
    return this.investorsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create investor profile' })
  async create(@Request() req, @Body() body: any) {
    return this.investorsService.create(req.user.id, body);
  }

  @Put()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update investor profile' })
  async update(@Request() req, @Body() body: any) {
    return this.investorsService.update(req.user.id, body);
  }
}
