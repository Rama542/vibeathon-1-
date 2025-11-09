import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ConversationMode } from '@prisma/client';

@ApiTags('chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post('conversations')
  @ApiOperation({ summary: 'Create a new conversation' })
  async createConversation(@Request() req, @Body() body: { mode: ConversationMode }) {
    return this.chatService.createConversation(req.user.id, body.mode);
  }

  @Get('conversations')
  @ApiOperation({ summary: 'Get user conversations' })
  async getUserConversations(@Request() req) {
    return this.chatService.getUserConversations(req.user.id);
  }

  @Get('conversations/:id')
  @ApiOperation({ summary: 'Get conversation with messages' })
  async getConversation(@Param('id') id: string) {
    return this.chatService.getConversation(id);
  }

  @Post('conversations/:id/messages')
  @ApiOperation({ summary: 'Send a message' })
  async sendMessage(
    @Param('id') id: string,
    @Request() req,
    @Body() body: { content: string },
  ) {
    return this.chatService.sendMessage(id, body.content, req.user.id);
  }

  @Get('conversations/:id/export')
  @ApiOperation({ summary: 'Export conversation transcript' })
  async exportTranscript(@Param('id') id: string, @Query('format') format?: 'json' | 'text') {
    return this.chatService.exportTranscript(id, format);
  }

  @Delete('conversations/:id')
  @ApiOperation({ summary: 'Delete conversation' })
  async deleteConversation(@Param('id') id: string, @Request() req) {
    return this.chatService.deleteConversation(id, req.user.id);
  }
}
