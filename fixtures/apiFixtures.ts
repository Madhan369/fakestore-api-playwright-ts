import { test as base, expect, APIRequestContext, APIResponse, TestInfo } from '@playwright/test';
import { ApiTestData } from '../api/types';
import { DataProvider } from '../utils/dataReader';
import { getEnv } from '../utils/env';

interface ApiExchange {
  request: {
    method: string;
    url: string;
    data?: unknown;
  };
  response: {
    status: number;
    durationMs: number;
    headers: Record<string, string>;
    body: unknown;
  };
}

export interface LoginPayload {
  username: string;
  password: string;
}

type EvidenceMode = 'all' | 'failed' | 'none';
type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

const HTTP_METHODS: ReadonlySet<string> = new Set<HttpMethod>([
  'get',
  'post',
  'put',
  'patch',
  'delete',
]);
const SENSITIVE_KEYS = new Set(['password', 'token', 'authorization', 'api_key', 'secret']);
const USEFUL_HEADERS = new Set([
  'content-type',
  'content-length',
  'date',
  'cache-control',
  'etag',
  'location',
  'x-request-id',
]);
const lastDurationByTest = new WeakMap<TestInfo, number>();

function getEvidenceMode(): EvidenceMode {
  const mode = getEnv('ATTACH_EVIDENCE', 'all').toLowerCase();
  if (mode === 'failed' || mode === 'none') {
    return mode;
  }
  return 'all';
}

function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitive);
  }
  if (value !== null && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      output[key] = SENSITIVE_KEYS.has(key.toLowerCase()) ? '***REDACTED***' : redactSensitive(entry);
    }
    return output;
  }
  return value;
}

function pickUsefulHeaders(headers: Record<string, string>): Record<string, string> {
  const filtered: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (USEFUL_HEADERS.has(key.toLowerCase())) {
      filtered[key] = value;
    }
  }
  return filtered;
}

async function safeReadBody(response: APIResponse): Promise<unknown> {
  try {
    const text = await response.text();
    if (!text) return '';
    try {
      return redactSensitive(JSON.parse(text));
    } catch {
      return text;
    }
  } catch {
    return '<unable to read response body>';
  }
}

/**
 * Returns the elapsed duration (in ms) of the most recent API request made in the given test.
 * Throws if no tracked request timing was recorded (for example, if `request.fetch()` was used).
 */
export function getLastDurationMs(testInfo: TestInfo): number {
  const durationMs = lastDurationByTest.get(testInfo);
  if (durationMs === undefined) {
    throw new Error(
      `No API request timing recorded for "${testInfo.title}". Use tracked request methods (get/post/put/patch/delete).`
    );
  }
  return durationMs;
}

type ApiFixtures = {
  testData: ApiTestData;
  loginPayload: LoginPayload;
};

/**
 * Custom Playwright test fixture providing:
 * 1) Cached, typed `testData`
 * 2) `loginPayload` sourced from `.env` credentials
 * 3) Request timing recorded per test (read via `getLastDurationMs(testInfo)`)
 * 4) Automatic request/response capture attached to Playwright HTML & Allure reports
 *    controlled by `ATTACH_EVIDENCE` (`all` | `failed` | `none`, default: `all`)
 */
export const test = base.extend<ApiFixtures>({
  testData: async ({}, use) => {
    const data = DataProvider.readJson<ApiTestData>('./testdata/apiTestData.json');
    await use(data);
  },

  loginPayload: async ({}, use) => {
    await use({
      username: getEnv('API_USERNAME'),
      password: getEnv('API_PASSWORD'),
    });
  },

  request: async ({ request }, use, testInfo) => {
    const evidenceMode = getEvidenceMode();
    const exchanges: ApiExchange[] = [];

    const trackedRequest = new Proxy(request, {
      get(target, prop, receiver) {
        if (typeof prop === 'string' && HTTP_METHODS.has(prop)) {
          return async (
            url: string,
            options?: Parameters<APIRequestContext['post']>[1]
          ): Promise<APIResponse> => {
            const startTime = Date.now();
            const response = await (target[prop as HttpMethod] as Function)(url, options);
            const durationMs = Date.now() - startTime;
            lastDurationByTest.set(testInfo, durationMs);

            if (evidenceMode !== 'none') {
              exchanges.push({
                request: {
                  method: prop.toUpperCase(),
                  url: response.url(),
                  data: options?.data !== undefined ? redactSensitive(options.data) : undefined,
                },
                response: {
                  status: response.status(),
                  durationMs,
                  headers: pickUsefulHeaders(response.headers()),
                  body: await safeReadBody(response),
                },
              });
            }

            return response;
          };
        }
        return Reflect.get(target, prop, receiver);
      },
    });

    await use(trackedRequest);

    const failed = testInfo.status !== testInfo.expectedStatus;
    const shouldAttach = evidenceMode === 'all' || (evidenceMode === 'failed' && failed);

    if (shouldAttach && exchanges.length > 0) {
      await testInfo.attach('API Request & Response Evidence', {
        body: JSON.stringify(exchanges, null, 2),
        contentType: 'application/json',
      });
    }
  },
});

export { expect };
