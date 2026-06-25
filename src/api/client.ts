import type { ApiEnvelope, ApiError } from './types';
import { getApiBase } from '@/config/loader';

let tokenAccessor: (() => string | null) | null = null;

export function setTokenAccessor(fn: () => string | null): void {
  tokenAccessor = fn;
}

let onUnauthorized: (() => void) | null = null;

export function setOnUnauthorized(fn: () => void): void {
  onUnauthorized = fn;
}

async function request<T>(
  method: string,
  path: string,
  options?: {
    body?: unknown;
    params?: Record<string, string | number | undefined>;
  },
): Promise<{ data: T; request_id: string | null }> {
  let url = `${getApiBase()}${path}`;

  // Build query string
  if (options?.params) {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(options.params)) {
      if (value !== undefined && value !== '') {
        searchParams.set(key, String(value));
      }
    }
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (tokenAccessor) {
    const token = tokenAccessor();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: options?.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw {
      http_status: null,
      message: 'network_error',
      request_id: null,
      detail: '网络连接失败，请检查后端服务是否运行',
    } satisfies ApiError;
  }

  // Handle 401
  if (response.status === 401 && onUnauthorized) {
    onUnauthorized();
  }

  // Parse JSON envelope — read text first so we can debug non-JSON responses
  const responseText = await response.text();
  let json: ApiEnvelope<T>;
  try {
    json = JSON.parse(responseText) as ApiEnvelope<T>;
  } catch {
    console.error(`[API] ${method} ${path} — non-JSON response:`, responseText.substring(0, 500));
    throw {
      http_status: response.status,
      message: 'internal_error',
      request_id: null,
      detail: `服务器返回非 JSON 响应 (HTTP ${response.status}): ${responseText.substring(0, 100)}`,
    } satisfies ApiError;
  }

  if (!response.ok || json.code !== 200) {
    throw {
      http_status: response.status,
      message: mapErrorMessage(json.code, response.status),
      request_id: json.request_id ?? null,
      detail: json.message || '未知错误',
    } satisfies ApiError;
  }

  return { data: json.data, request_id: json.request_id ?? null };
}

function mapErrorMessage(code: number, httpStatus: number): ApiError['message'] {
  if (httpStatus === 401 || code === 401) return 'unauthorized';
  if (httpStatus === 403 || code === 403) return 'forbidden';
  if (httpStatus === 404 || code === 404) return 'not_found';
  if (httpStatus === 409 || code === 409) return 'conflict';
  if (httpStatus === 400 && code === 400) return 'invalid_params';
  if (httpStatus >= 500) return 'internal_error';
  return 'internal_error';
}

// GET
export function apiGet<T>(
  path: string,
  params?: Record<string, string | number | undefined>,
): Promise<{ data: T; request_id: string | null }> {
  return request<T>('GET', path, { params });
}

// POST
export function apiPost<T>(
  path: string,
  body?: unknown,
): Promise<{ data: T; request_id: string | null }> {
  return request<T>('POST', path, { body });
}

// PUT
export function apiPut<T>(
  path: string,
  body?: unknown,
): Promise<{ data: T; request_id: string | null }> {
  return request<T>('PUT', path, { body });
}

// DELETE
export function apiDelete<T>(
  path: string,
  body?: unknown,
): Promise<{ data: T; request_id: string | null }> {
  return request<T>('DELETE', path, { body });
}

// POST returning a raw Blob — for file exports that are not JSON envelopes (e.g. CSV).
// JSON-envelope responses can still be read by the caller via blob.text().
export async function apiPostBlob(
  path: string,
  body?: unknown,
): Promise<{ blob: Blob; contentType: string }> {
  const url = `${getApiBase()}${path}`;
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (tokenAccessor) {
    const token = tokenAccessor();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw {
      http_status: null,
      message: 'network_error',
      request_id: null,
      detail: '网络连接失败，请检查后端服务是否运行',
    } satisfies ApiError;
  }
  if (res.status === 401 && onUnauthorized) onUnauthorized();
  if (!res.ok) {
    throw {
      http_status: res.status,
      message: mapErrorMessage(res.status, res.status),
      request_id: null,
      detail: `HTTP ${res.status}`,
    } satisfies ApiError;
  }
  const blob = await res.blob();
  return { blob, contentType: res.headers.get('Content-Type') ?? '' };
}

// Plain text GET for non-envelope endpoints
export async function apiGetRaw(path: string): Promise<string> {
  const url = `${getApiBase()}${path}`;
  const headers: Record<string, string> = {};
  if (tokenAccessor) {
    const token = tokenAccessor();
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(url, { headers });
  if (!res.ok) {
    if (res.status === 401 && onUnauthorized) onUnauthorized();
    throw {
      http_status: res.status,
      message: 'internal_error',
      request_id: null,
      detail: `HTTP ${res.status}`,
    } satisfies ApiError;
  }
  return res.text();
}

// Special health check (no envelope)
export async function apiGetHealth(): Promise<string> {
  const res = await fetch(`${getApiBase()}/health`);
  if (!res.ok) throw { http_status: res.status, message: 'network_error', request_id: null, detail: '后端不可达' } satisfies ApiError;
  return res.text();
}
