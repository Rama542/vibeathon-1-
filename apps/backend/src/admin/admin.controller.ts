import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Get dashboard metrics' })
  async getMetrics() {
    return this.adminService.getDashboardMetrics();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  async getUsers(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getUsers(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get all conversations' })
  async getConversations(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getConversations(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('system-prompt')
  @ApiOperation({ summary: 'Get system prompt' })
  async getSystemPrompt() {
    return { prompt: await this.adminService.getSystemPrompt() };
  }

  @Put('system-prompt')
  @ApiOperation({ summary: 'Update system prompt' })
  async updateSystemPrompt(@Request() req, @Body() body: { prompt: string }) {
    await this.adminService.createAuditLog('UPDATE_SYSTEM_PROMPT', req.user.id, {
      oldPrompt: await this.adminService.getSystemPrompt(),
      newPrompt: body.prompt,
    });

    return this.adminService.updateSystemPrompt(body.prompt);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete user and all data' })
  async deleteUser(@Param('id') id: string, @Request() req) {
    await this.adminService.createAuditLog('DELETE_USER', req.user.id, { userId: id });
    return this.adminService.deleteUser(id);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get audit logs' })
  async getAuditLogs(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.adminService.getAuditLogs(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 50,
    );
  }
}
