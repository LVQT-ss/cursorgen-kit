const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

async function request(endpoint: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }

  return res.json();
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (email: string, password: string, name: string) =>
    request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),

  getProfile: () => request('/auth/profile'),

  seed: () => request('/auth/seed', { method: 'POST' }),

  // Posts (public)
  getPosts: (page = 1, limit = 10, category?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (category) params.append('category', category);
    return request(`/posts?${params}`);
  },

  getPostBySlug: (slug: string) => request(`/posts/slug/${slug}`),

  getCategories: () => request('/posts/categories'),

  // Posts (admin)
  getAdminPosts: (page = 1, limit = 20) =>
    request(`/posts/admin/all?page=${page}&limit=${limit}`),

  getPost: (id: number) => request(`/posts/${id}`),

  createPost: (data: any) =>
    request('/posts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updatePost: (id: number, data: any) =>
    request(`/posts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deletePost: (id: number) =>
    request(`/posts/${id}`, { method: 'DELETE' }),

  // Upload
  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return request('/upload/image', {
      method: 'POST',
      body: formData,
    });
  },
};
