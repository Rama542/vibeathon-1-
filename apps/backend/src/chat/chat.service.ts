import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { LlmService, LlmMessage } from '../llm/llm.service';
import { ScoringService } from '../evaluations/scoring.service';
import { ConversationMode, MessageSender } from '@prisma/client';
import { SYSTEM_PROMPT } from './prompts/system-prompt';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  private readonly CONTEXT_WINDOW = 10; // Last N messages to send to LLM

  constructor(
    private prisma: PrismaService,
    private llmService: LlmService,
    private scoringService: ScoringService,
  ) {}

  /**
   * Create a new conversation
   */
  async createConversation(userId: string, mode: ConversationMode) {
    return this.prisma.conversation.create({
      data: {
        userId,
        mode,
      },
    });
  }

  /**
   * Get conversation with messages
   */
  async getConversation(conversationId: string) {
    return this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        messages: {
          orderBy: { timestamp: 'asc' },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  /**
   * Send a message and get AI response
   */
  async sendMessage(conversationId: string, content: string, userId: string) {
    // Save user message
    const userMessage = await this.prisma.message.create({
      data: {
        conversationId,
        sender: MessageSender.USER,
        content,
      },
    });

    // Get conversation context
    const conversation = await this.getConversation(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    // Build LLM messages with context window
    const recentMessages = conversation.messages.slice(-this.CONTEXT_WINDOW);
    const llmMessages: LlmMessage[] = [
      {
        role: 'system',
        content: await this.getSystemPrompt(),
      },
      ...recentMessages.map((msg) => ({
        role: msg.sender === MessageSender.USER ? 'user' as const : 'assistant' as const,
        content: msg.content,
      })),
    ];

    // Get AI response
    try {
      const response = await this.llmService.generateChatCompletion(llmMessages, {
        temperature: 0.7,
        maxTokens: 1000,
      });

      // Save assistant message
      const assistantMessage = await this.prisma.message.create({
        data: {
          conversationId,
          sender: MessageSender.ASSISTANT,
          content: response.content,
          metadata: {
            provider: response.provider,
            tokensUsed: response.tokensUsed,
          },
        },
      });

      return {
        userMessage,
        assistantMessage,
      };
    } catch (error) {
      this.logger.error('Failed to get AI response', error);
      throw error;
    }
  }

  /**
   * Get system prompt (from DB or default)
   */
  private async getSystemPrompt(): Promise<string> {
    const config = await this.prisma.systemConfig.findUnique({
      where: { key: 'SYSTEM_PROMPT' },
    });

    return config?.value || SYSTEM_PROMPT;
  }

  /**
   * Get user conversations
   */
  async getUserConversations(userId: string) {
    return this.prisma.conversation.findMany({
      where: { userId },
      include: {
        messages: {
          orderBy: { timestamp: 'desc' },
          take: 1,
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Export conversation transcript
   */
  async exportTranscript(conversationId: string, format: 'json' | 'text' = 'json') {
    const conversation = await this.getConversation(conversationId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    if (format === 'json') {
      return conversation;
    }

    // Text format
    let transcript = `IdeaMeet Conversation Transcript\n`;
    transcript += `Mode: ${conversation.mode}\n`;
    transcript += `Date: ${conversation.createdAt.toISOString()}\n`;
    transcript += `\n${'='.repeat(50)}\n\n`;

    conversation.messages.forEach((msg) => {
      const sender = msg.sender === MessageSender.USER ? 'You' : 'IdeaMeet AI';
      transcript += `[${msg.timestamp.toLocaleString()}] ${sender}:\n`;
      transcript += `${msg.content}\n\n`;
    });

    return transcript;
  }

  /**
   * Delete conversation and all messages
   */
  async deleteConversation(conversationId: string, userId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation || conversation.userId !== userId) {
      throw new Error('Conversation not found or unauthorized');
    }

    await this.prisma.conversation.delete({
      where: { id: conversationId },
    });

    return { message: 'Conversation deleted successfully' };
  }
}
