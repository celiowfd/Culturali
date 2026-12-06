import { apiUrl } from './config';

export interface ApiErrorBody {
  error?: { code?: string; message?: string };
}

export class ApiClientError extends Error {
  status: number;
  code?: string;
  body?: unknown;

  constructor(message: string, status: number, code?: string, body?: unknown) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
  token?: string;
  body?: unknown;
  timeoutMs?: number;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 10000);
  try {
    const headers = new Headers(options.headers);
    if (options.body !== undefined && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (options.token) headers.set('Authorization', `Bearer ${options.token}`);

    const response = await fetch(apiUrl(path), {
      ...options,
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal ?? controller.signal,
    });

    const text = await response.text();
    const data = text ? (JSON.parse(text) as unknown) : undefined;

    if (!response.ok) {
      const err = (data as ApiErrorBody | undefined)?.error;
      throw new ApiClientError(
        err?.message || `Erro de API (${response.status})`,
        response.status,
        err?.code,
        data,
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiClientError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiClientError('Tempo limite ao chamar a API.', 0, 'TIMEOUT');
    }
    throw new ApiClientError('Falha de rede ao chamar a API.', 0, 'NETWORK_ERROR');
  } finally {
    clearTimeout(timeout);
  }
}
