import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AIService } from './ai.service';
import { GeminiProvider } from './providers/gemini.provider';
import { PrismaService } from '../../database/prisma.service';

@Module({
      imports: [ConfigModule],
      providers: [AIService, GeminiProvider, PrismaService],
      exports: [AIService],
})
export class AIModule { }
