import { apiClient } from './client';

export interface UploadResult {
      key: string;
      url: string;
      size: number;
      contentType: string;
}

export const storageApi = {
      /**
       * Upload single file to R2
       */
      uploadFile: async (file: File, folder = 'products'): Promise<UploadResult> => {
            const formData = new FormData();
            formData.append('file', file);

            const { data } = await apiClient.post(`/storage/upload?folder=${folder}`, formData, {
                  headers: {
                        'Content-Type': 'multipart/form-data',
                  },
            });
            return data.data || data;
      },

      /**
       * Upload multiple files
       */
      uploadFiles: async (files: File[], folder = 'products'): Promise<UploadResult[]> => {
            const formData = new FormData();
            files.forEach((file) => formData.append('files', file));

            const { data } = await apiClient.post(`/storage/upload/multiple?folder=${folder}`, formData, {
                  headers: {
                        'Content-Type': 'multipart/form-data',
                  },
            });
            return data.data || data;
      },

      /**
       * Delete file from R2
       */
      deleteFile: async (key: string): Promise<{ success: boolean }> => {
            const { data } = await apiClient.delete(`/storage/${encodeURIComponent(key)}`);
            return data.data || data;
      },

      /**
       * Check if storage is enabled
       */
      getStatus: async (): Promise<{ enabled: boolean }> => {
            const { data } = await apiClient.get('/storage/status');
            return data.data || data;
      },
};
