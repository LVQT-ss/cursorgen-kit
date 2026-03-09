import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, GenerateContentResult } from '@google/generative-ai';

export interface GeminiMessage {
      role: 'user' | 'model';
      parts: { text: string }[];
}

@Injectable()
export class GeminiProvider {
      private readonly logger = new Logger(GeminiProvider.name);
      private genAI: GoogleGenerativeAI | null = null;

      constructor(private readonly configService: ConfigService) {
            const apiKey = this.configService.get<string>('ai.geminiApiKey');
            if (apiKey) {
                  this.genAI = new GoogleGenerativeAI(apiKey);
                  this.logger.log('Gemini AI provider initialized');
            } else {
                  this.logger.warn('GEMINI_API_KEY not set — AI auto-reply disabled');
            }
      }

      get isAvailable(): boolean {
            return this.genAI !== null;
      }

      async generateReply(
            systemPrompt: string,
            conversationHistory: GeminiMessage[],
            userMessage: string,
      ): Promise<string | null> {
            if (!this.genAI) return null;

            try {
                  const model = this.genAI.getGenerativeModel({
                        model: 'gemini-2.5-flash-lite',
                        systemInstruction: systemPrompt,
                        generationConfig: {
                              temperature: 0.7,
                              topP: 0.9,
                              maxOutputTokens: 500,
                              responseMimeType: 'application/json',
                        },
                  });

                  const chat = model.startChat({
                        history: this.ensureUserFirst(conversationHistory),
                  });

                  const result: GenerateContentResult = await chat.sendMessage(userMessage);
                  const responseText = result.response.text();
                  return responseText;
            } catch (error: any) {
                  this.logger.error(`Gemini API error: ${error.message}`);

                  // Rate limit hit
                  if (error.status === 429) {
                        this.logger.warn('Gemini rate limit reached');
                  }

                  return null;
            }
      }

      /**
       * Ensure conversation history starts with 'user' role (Gemini API requirement).
       */
      private ensureUserFirst(history: GeminiMessage[]): GeminiMessage[] {
            const firstUserIndex = history.findIndex(m => m.role === 'user');
            if (firstUserIndex <= 0) return history;
            return history.slice(firstUserIndex);
      }
}
