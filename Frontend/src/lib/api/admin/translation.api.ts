import { apiClient } from '@/lib/api/client';

export const adminTranslationApi = {
      // Translate a single text
      translateText: async (text: string, from: string = 'en', to: string = 'vi') => {
            const res = await apiClient.post<any>('/translate/text', { text, from, to });
            return res.data || res;
      },

      // Bulk translate all product descriptions
      translateProducts: async (direction: 'en-to-vi' | 'vi-to-en' = 'en-to-vi', force: boolean = false) => {
            const res = await apiClient.post<any>('/translate/products', { direction, force });
            return res.data || res;
      },

      // Bulk translate all blog posts
      translateBlogPosts: async (direction: 'en-to-vi' | 'vi-to-en' = 'en-to-vi') => {
            const res = await apiClient.post<any>('/translate/blog-posts', { direction });
            return res.data || res;
      },
};
