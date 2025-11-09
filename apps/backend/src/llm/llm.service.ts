import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmResponse {
  content: string;
  provider: 'flameblue' | 'openai';
  tokensUsed?: number;
}

/**
 * LLM Service - Abstracted adapter for FlameBlue (primary) + OpenAI (fallback)
 * Provides secure server-side proxy for calling LLM APIs
 */
@Injectable()
export class LlmService {
  private readonly logger = new Logger(LlmService.name);
  private flameblueClient: AxiosInstance;
  private openaiClient: AxiosInstance;

  constructor() {
    // Initialize FlameBlue client
    if (process.env.FLAMEBLUE_API_KEY) {
      this.flameblueClient = axios.create({
        baseURL: process.env.FLAMEBLUE_API_URL || 'https://api.flameblue.ai/v1',
        headers: {
          'Authorization': `Bearer ${process.env.FLAMEBLUE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      });
      this.logger.log('✅ FlameBlue client initialized');
    } else {
      this.logger.warn('⚠️  FlameBlue API key not configured');
    }

    // Initialize OpenAI client as fallback
    if (process.env.OPENAI_API_KEY) {
      this.openaiClient = axios.create({
        baseURL: 'https://api.openai.com/v1',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      });
      this.logger.log('✅ OpenAI fallback client initialized');
    } else {
      this.logger.warn('⚠️  OpenAI API key not configured');
    }
  }

  /**
   * Generate chat completion using FlameBlue (primary) or OpenAI (fallback)
   */
  async generateChatCompletion(
    messages: LlmMessage[],
    options?: {
      temperature?: number;
      maxTokens?: number;
      model?: string;
    },
  ): Promise<LlmResponse> {
    const temperature = options?.temperature ?? 0.7;
    const maxTokens = options?.maxTokens ?? 1000;

    // Try FlameBlue first
    if (this.flameblueClient) {
      try {
        const response = await this.callFlameBlue(messages, temperature, maxTokens, options?.model);
        this.logger.log('✅ FlameBlue response received');
        return response;
      } catch (error) {
        this.logger.error('❌ FlameBlue failed, falling back to OpenAI', error.message);
      }
    }

    // Fallback to OpenAI
    if (this.openaiClient) {
      try {
        const response = await this.callOpenAI(messages, temperature, maxTokens, options?.model);
        this.logger.log('✅ OpenAI response received');
        return response;
      } catch (error) {
        this.logger.error('❌ OpenAI failed', error.message);
        throw new Error('All LLM providers failed');
      }
    }

    throw new Error('No LLM provider configured');
  }

  /**
   * Call FlameBlue API
   */
  private async callFlameBlue(
    messages: LlmMessage[],
    temperature: number,
    maxTokens: number,
    model?: string,
  ): Promise<LlmResponse> {
    const response = await this.flameblueClient.post('/chat/completions', {
      model: model || 'flameblue-default',
      messages,
      temperature,
      max_tokens: maxTokens,
    });

    return {
      content: response.data.choices[0].message.content,
      provider: 'flameblue',
      tokensUsed: response.data.usage?.total_tokens,
    };
  }

  /**
   * Call OpenAI API
   */
  private async callOpenAI(
    messages: LlmMessage[],
    temperature: number,
    maxTokens: number,
    model?: string,
  ): Promise<LlmResponse> {
    const response = await this.openaiClient.post('/chat/completions', {
      model: model || 'gpt-4',
      messages,
      temperature,
      max_tokens: maxTokens,
    });

    return {
      content: response.data.choices[0].message.content,
      provider: 'openai',
      tokensUsed: response.data.usage?.total_tokens,
    };
  }

  /**
   * Check if any LLM provider is available
   */
  isAvailable(): boolean {
    return !!(this.flameblueClient || this.openaiClient);
  }
}
