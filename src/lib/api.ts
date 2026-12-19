import { auth } from './firebase';

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Authentication required. Please sign in.');
  }

  const token = await user.getIdToken();
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json().catch(() => ({}))
    : {};

  if (!response.ok) {
    if (typeof data.error === 'string' && data.error.trim()) {
      throw new Error(data.error);
    }
    if (response.status === 500) {
      throw new Error(
        'সার্ভার API এরর (500): Vercel-এর সর্বশেষ কোড Sync/Deploy হয়েছে কি না এবং DATABASE_URL ও FIREBASE_PROJECT_ID সেট করা আছে কি না যাচাই করুন।'
      );
    }
    throw new Error(`Request failed (${response.status})`);
  }

  return data as T;
}
