import type { ApiFailure, ApiSuccess } from '@food-delivery/shared';

const apiUrl = (
  import.meta.env.VITE_API_URL || 'http://localhost:4000'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  const body = (await response.json().catch(() => null)) as
    ApiSuccess<T> | ApiFailure | null;

  if (!response.ok || !body || !body.success) {
    const failure = body && !body.success ? body.error : undefined;
    throw new ApiError(
      failure?.message ?? 'We could not complete that request.',
      failure?.code ?? 'REQUEST_FAILED',
      response.status,
    );
  }
  return body.data;
}
