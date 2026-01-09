
import { apiFetch } from '../api';

export const importApi = {
    uploadParser: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        return apiFetch<{ headers: string[], sample_rows: any[] }>('/customers/import/parser/', {
            method: 'POST',
            body: formData
        });
    },

    importData: async (data: {
        file: File,
        mapping: Record<string, string>,
        store_id: string,
        default_platform: string
    }) => {
        const formData = new FormData();
        formData.append('file', data.file);
        formData.append('mapping', JSON.stringify(data.mapping));
        formData.append('store_id', data.store_id);
        formData.append('default_platform', data.default_platform);

        return apiFetch<{ imported: number, skipped: number, errors: number }>('/customers/import/', {
            method: 'POST',
            body: formData
        });
    }
};
