import { apiGetHealth, apiGetRaw } from './client';
import type { HealthResponse } from './types';

export async function checkHealth(): Promise<HealthResponse> {
  const text = await apiGetHealth();
  try {
    return JSON.parse(text) as HealthResponse;
  } catch {
    return { status: 'error' };
  }
}

export async function checkAdminTest(): Promise<string> {
  return apiGetRaw('/admin/test');
}
