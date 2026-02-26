import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class TranslationService {
      private readonly logger = new Logger(TranslationService.name);
      private translateFn: any = null;

      constructor(private readonly prisma: PrismaService) { }

      // Lazy-load the ESM module at runtime
      private async getTranslate() {
            if (!this.translateFn) {
                  const mod = await (eval('import("google-translate-api-x")') as Promise<any>);
                  this.translateFn = mod.default || mod.translate || mod;
            }
            return this.translateFn;
      }

      // ============================================
      // SINGLE TEXT TRANSLATION
      // ============================================

      async translateText(text: string, from: string = 'en', to: string = 'vi'): Promise<string> {
            if (!text || text.trim().length === 0) return '';

            try {
                  const translate = await this.getTranslate();
                  const result = await translate(text, { from, to });
                  return result.text;
            } catch (error: any) {
                  this.logger.warn(`Translation failed: ${error.message}`);
                  throw error;
            }
      }

      // ============================================
      // BULK TRANSLATE PRODUCTS (Combined SEO approach)
      // 1. gameInfo.aboutGame (HTML) → gameInfo.aboutGameVi
      // 2. descriptionEn (short text for meta) → descriptionVi
      // ============================================

      async translateAllProducts(direction: 'en-to-vi' | 'vi-to-en' = 'en-to-vi', force: boolean = false) {
            this.logger.log(`🌐 Starting bulk product translation (${direction}, force=${force})...`);

            const fromLang = direction === 'en-to-vi' ? 'en' : 'vi';
            const toLang = direction === 'en-to-vi' ? 'vi' : 'en';

            // Only get parent products (plans inherit from parent)
            const products = await this.prisma.product.findMany({
                  where: { parentProductId: null },
                  select: {
                        id: true,
                        nameVi: true,
                        nameEn: true,
                        descriptionVi: true,
                        descriptionEn: true,
                        metaTitleVi: true,
                        metaTitleEn: true,
                        metaDescVi: true,
                        metaDescEn: true,
                        gameInfo: true,
                  },
            });

            let translated = 0;
            let skipped = 0;
            let failed = 0;

            for (const product of products) {
                  try {
                        const gameInfo = product.gameInfo as any;
                        const updateData: any = {};
                        const gameInfoUpdate: any = gameInfo ? { ...gameInfo } : {};
                        let hasChanges = false;

                        // ── PART 1: Translate gameInfo.aboutGame (HTML) ──
                        const aboutGame = gameInfo?.aboutGame as string;
                        const aboutGameVi = gameInfo?.aboutGameVi as string;

                        if (direction === 'en-to-vi' && aboutGame && aboutGame.trim().length > 0) {
                              // Only translate if force or aboutGameVi is empty/same as source
                              if (force || !aboutGameVi || aboutGameVi.trim().length === 0) {
                                    try {
                                          const translatedHtml = await this.translateText(aboutGame, fromLang, toLang);
                                          gameInfoUpdate.aboutGameVi = translatedHtml;
                                          hasChanges = true;
                                          this.logger.log(`  📝 Translated aboutGame for: ${product.nameVi}`);
                                          await this.sleep(500);
                                    } catch (err: any) {
                                          this.logger.warn(`  ⚠️ aboutGame translation failed: ${err.message}`);
                                    }
                              }
                        }

                        // ── PART 2: Populate descriptionEn if empty ──
                        if (!product.descriptionEn && aboutGame) {
                              // Strip HTML and take first 300 chars as short description
                              const plainText = this.stripHtml(aboutGame).substring(0, 500).trim();
                              if (plainText.length > 0) {
                                    updateData.descriptionEn = plainText;
                                    hasChanges = true;
                              }
                        }

                        // ── PART 3: Translate descriptionEn → descriptionVi ──
                        const descEn = updateData.descriptionEn || product.descriptionEn;
                        if (direction === 'en-to-vi' && descEn && descEn.trim().length > 0) {
                              if (force || !product.descriptionVi || product.descriptionVi.trim().length === 0) {
                                    try {
                                          updateData.descriptionVi = await this.translateText(descEn, fromLang, toLang);
                                          hasChanges = true;
                                          await this.sleep(300);
                                    } catch (err: any) {
                                          this.logger.warn(`  ⚠️ description translation failed: ${err.message}`);
                                    }
                              }
                        }

                        // ── PART 4: Auto-generate meta titles ──
                        if (force || !product.metaTitleVi) {
                              const name = product.nameVi || product.nameEn || '';
                              if (name) {
                                    updateData.metaTitleVi = `Mua ${name} giá rẻ | DailyAcc247`;
                                    hasChanges = true;
                              }
                        }
                        if (force || !product.metaTitleEn) {
                              const name = product.nameEn || product.nameVi || '';
                              if (name) {
                                    updateData.metaTitleEn = `Buy ${name} | DailyAcc247`;
                                    hasChanges = true;
                              }
                        }

                        // ── PART 5: Auto-populate metaDesc from description ──
                        const descVi = updateData.descriptionVi || product.descriptionVi;
                        const descEnForMeta = updateData.descriptionEn || product.descriptionEn;

                        if (force || !product.metaDescVi) {
                              if (descVi && descVi.trim().length > 0) {
                                    updateData.metaDescVi = descVi.substring(0, 160).trim();
                                    hasChanges = true;
                              }
                        }
                        if (force || !product.metaDescEn) {
                              if (descEnForMeta && descEnForMeta.trim().length > 0) {
                                    updateData.metaDescEn = descEnForMeta.substring(0, 160).trim();
                                    hasChanges = true;
                              }
                        }

                        if (!hasChanges) {
                              skipped++;
                              continue;
                        }

                        // Save gameInfo update if aboutGameVi was added
                        if (gameInfoUpdate.aboutGameVi) {
                              updateData.gameInfo = gameInfoUpdate;
                        }

                        // Update parent product
                        await this.prisma.product.update({
                              where: { id: product.id },
                              data: updateData,
                        });

                        // Sync description fields to children (plans)
                        const childUpdate: any = {};
                        if (updateData.descriptionVi) childUpdate.descriptionVi = updateData.descriptionVi;
                        if (updateData.descriptionEn) childUpdate.descriptionEn = updateData.descriptionEn;
                        if (updateData.gameInfo) childUpdate.gameInfo = updateData.gameInfo;

                        if (Object.keys(childUpdate).length > 0) {
                              await this.prisma.product.updateMany({
                                    where: { parentProductId: product.id },
                                    data: childUpdate,
                              });
                        }

                        translated++;
                        this.logger.log(`✅ [${translated}/${products.length}] Translated: ${product.nameVi}`);

                        // Rate limiting
                        await this.sleep(500);
                  } catch (error: any) {
                        failed++;
                        this.logger.warn(`⚠️ Failed to translate ${product.nameVi}: ${error.message}`);
                        await this.sleep(2000);
                  }
            }

            this.logger.log(`🌐 Product translation complete: ${translated} translated, ${skipped} skipped, ${failed} failed`);

            return {
                  message: `Product translation (${direction}) completed`,
                  translated,
                  skipped,
                  failed,
                  total: products.length,
            };
      }

      // ============================================
      // BULK TRANSLATE BLOG POSTS
      // ============================================

      async translateAllBlogPosts(direction: 'en-to-vi' | 'vi-to-en' = 'en-to-vi') {
            this.logger.log(`🌐 Starting bulk blog translation (${direction})...`);

            const fromLang = direction === 'en-to-vi' ? 'en' : 'vi';
            const toLang = direction === 'en-to-vi' ? 'vi' : 'en';

            const posts = await this.prisma.blogPost.findMany({
                  select: {
                        id: true,
                        titleVi: true,
                        titleEn: true,
                        excerptVi: true,
                        excerptEn: true,
                        contentVi: true,
                        contentEn: true,
                        metaDescVi: true,
                        metaDescEn: true,
                  },
            });

            let translated = 0;
            let skipped = 0;
            let failed = 0;

            for (const post of posts) {
                  try {
                        const updateData: any = {};
                        let hasChanges = false;

                        // Define field pairs to translate
                        const fieldPairs = [
                              { from: direction === 'en-to-vi' ? 'titleEn' : 'titleVi', to: direction === 'en-to-vi' ? 'titleVi' : 'titleEn' },
                              { from: direction === 'en-to-vi' ? 'excerptEn' : 'excerptVi', to: direction === 'en-to-vi' ? 'excerptVi' : 'excerptEn' },
                              { from: direction === 'en-to-vi' ? 'contentEn' : 'contentVi', to: direction === 'en-to-vi' ? 'contentVi' : 'contentEn' },
                              { from: direction === 'en-to-vi' ? 'metaDescEn' : 'metaDescVi', to: direction === 'en-to-vi' ? 'metaDescVi' : 'metaDescEn' },
                        ];

                        for (const pair of fieldPairs) {
                              const sourceText = post[pair.from] as string;
                              const targetText = post[pair.to] as string;

                              if (sourceText && sourceText.trim().length > 0) {
                                    // Only translate if target is empty or same as source
                                    if (!targetText || targetText.trim().length === 0 || targetText === sourceText) {
                                          updateData[pair.to] = await this.translateText(sourceText, fromLang, toLang);
                                          hasChanges = true;
                                          await this.sleep(300);
                                    }
                              }
                        }

                        if (hasChanges) {
                              await this.prisma.blogPost.update({
                                    where: { id: post.id },
                                    data: updateData,
                              });
                              translated++;
                              this.logger.log(`✅ [${translated}/${posts.length}] Blog translated: ${post.titleVi || post.titleEn}`);
                        } else {
                              skipped++;
                        }

                        await this.sleep(500);
                  } catch (error: any) {
                        failed++;
                        this.logger.warn(`⚠️ Failed to translate blog: ${error.message}`);
                        await this.sleep(2000);
                  }
            }

            this.logger.log(`🌐 Blog translation complete: ${translated} translated, ${skipped} skipped, ${failed} failed`);

            return {
                  message: `Blog translation (${direction}) completed`,
                  translated,
                  skipped,
                  failed,
                  total: posts.length,
            };
      }

      // ============================================
      // HELPERS
      // ============================================

      private stripHtml(html: string): string {
            return html
                  .replace(/<br\s*\/?>/gi, '\n')
                  .replace(/<\/p>/gi, '\n')
                  .replace(/<[^>]*>/g, '')
                  .replace(/&amp;/g, '&')
                  .replace(/&lt;/g, '<')
                  .replace(/&gt;/g, '>')
                  .replace(/&quot;/g, '"')
                  .replace(/&#39;/g, "'")
                  .replace(/\n{3,}/g, '\n\n')
                  .trim();
      }

      private sleep(ms: number) {
            return new Promise(resolve => setTimeout(resolve, ms));
      }
}
