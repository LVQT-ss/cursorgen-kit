import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { TranslationService } from './translation.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('translate')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class TranslationController {
      constructor(private readonly translationService: TranslationService) { }

      /**
       * Translate a single text string
       * POST /translate/text
       */
      @Post('text')
      async translateText(
            @Body() body: { text: string; from?: string; to?: string },
      ) {
            const { text, from = 'en', to = 'vi' } = body;
            const translated = await this.translationService.translateText(text, from, to);
            return { original: text, translated, from, to };
      }

      /**
       * Bulk translate all product descriptions
       * POST /translate/products
       */
      @Post('products')
      async translateProducts(
            @Body() body: { direction?: 'en-to-vi' | 'vi-to-en'; force?: boolean },
      ) {
            const direction = body?.direction || 'en-to-vi';
            const force = body?.force || false;
            return this.translationService.translateAllProducts(direction, force);
      }

      /**
       * Bulk translate all blog posts
       * POST /translate/blog-posts
       */
      @Post('blog-posts')
      async translateBlogPosts(
            @Body() body: { direction?: 'en-to-vi' | 'vi-to-en' },
      ) {
            const direction = body?.direction || 'en-to-vi';
            return this.translationService.translateAllBlogPosts(direction);
      }
}
