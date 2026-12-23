import { APIResponse } from '@playwright/test';

/**
 * Extracts a readable error message from a plain-text or JSON API error response.
 */
export async function extractErrorMessage(response: APIResponse): Promise<string> {
  const rawBody = await response.text();
  const trimmed = rawBody.trim();

  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (typeof parsed === 'string') {
      return parsed;
    }
    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      'message' in parsed &&
      typeof (parsed as { message: unknown }).message === 'string'
    ) {
      return (parsed as { message: string }).message;
    }
  } catch {
    // Plain-text response; fall back to trimmed body
  }

  return trimmed;
}
