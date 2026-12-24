import { test as base, expect, APIRequestContext, APIResponse, TestInfo } from '@playwright/test';
import { allure } from 'allure-playwright';
import { ApiTestData } from '../api/types';
import { DataProvider } from '../utils/dataReader';
import { config, EvidenceMode, getCredentials } from '../utils/config';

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

type HttpMethod = 'get' | 'post' | 'put' | 'patch' | 'delete';

const HTTP_METHODS: ReadonlySet<string> = new Set<HttpMethod>([
  'get',
  'post',
  'put',
  'patch',
  'delete',
]);
const SENSITIVE_KEYS = new Set([
  'username',
  'password',
  'token',
  'authorization',
  'api_key',
  'secret',
]);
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

function redactSensitive(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redactSensitive);
  }
  if (value !== null && typeof value === 'object') {
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      output[key] = SENSITIVE_KEYS.has(key.toLowerCase())
        ? '***REDACTED***'
        : redactSensitive(entry);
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
  allureLabels: void;
  testData: ApiTestData;
  loginPayload: LoginPayload;
};

/**
 * Custom Playwright test fixture providing:
 * 1) Automatic Allure labels (`epic`, `feature`, `story`, `severity`, `tms`) for every test
 * 2) Cached, typed `testData`
 * 3) `loginPayload` sourced from `.env` credentials
 * 4) Request timing recorded per test (read via `getLastDurationMs(testInfo)`)
 * 5) Automatic request/response capture attached to Playwright HTML & Allure reports
 *    controlled by `ATTACH_EVIDENCE` (`all` | `failed` | `none`, default: `all`)
 */
export const test = base.extend<ApiFixtures>({
  allureLabels: [
    // eslint-disable-next-line no-empty-pattern
    async ({}, use, testInfo) => {
      for (const { type, description } of testInfo.annotations) {
        if (!description) continue;
        if (type === 'epic') await allure.epic(description);
        else if (type === 'feature') await allure.feature(description);
        else if (type === 'story') await allure.story(description);
        else if (type === 'severity') await allure.severity(description);
        else if (type === 'testcase') await allure.label('tms', description);
      }
      await use();
    },
    { auto: true },
  ],

  // eslint-disable-next-line no-empty-pattern
  testData: async ({}, use) => {
    const data = DataProvider.readJson<ApiTestData>('./testdata/apiTestData.json');
    await use(data);
  },

  // eslint-disable-next-line no-empty-pattern
  loginPayload: async ({}, use) => {
    await use(getCredentials());
  },

  request: async ({ request }, use, testInfo) => {
    const evidenceMode: EvidenceMode = config.attachEvidence;
    const exchanges: ApiExchange[] = [];

    const trackedRequest = new Proxy(request, {
      get(target, prop, receiver) {
        if (typeof prop === 'string' && HTTP_METHODS.has(prop)) {
          return async (
            url: string,
            options?: Parameters<APIRequestContext['post']>[1]
          ): Promise<APIResponse> => {
            const startTime = Date.now();
            const method = target[prop as HttpMethod] as (
              requestUrl: string,
              requestOptions?: Parameters<APIRequestContext['post']>[1]
            ) => Promise<APIResponse>;
            const response = await method.call(target, url, options);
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
