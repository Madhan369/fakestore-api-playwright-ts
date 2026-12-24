import { getEnv, getNumberEnv } from './env';

export type EvidenceMode = 'all' | 'failed' | 'none';

export interface TestConfig {
  baseUrl: string;
  productId: number;
  userId: number;
  cartId: number;
  limit: number;
  startDate: string;
  endDate: string;
  slaMs: number;
  attachEvidence: EvidenceMode;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const EVIDENCE_MODES: readonly EvidenceMode[] = ['all', 'failed', 'none'];

/**
 * Reads and validates every non-secret test setting in one pass.
 * All problems are collected and reported together, so a misconfigured `.env`
 * is fixed in one go instead of one missing variable at a time.
 */
function loadConfig(): TestConfig {
  const errors: string[] = [];

  function read<T>(reader: () => T, fallback: T): T {
    try {
      return reader();
    } catch (error) {
      errors.push((error as Error).message);
      return fallback;
    }
  }

  function readDate(name: string): string {
    return read(() => {
      const value = getEnv(name);
      if (!ISO_DATE.test(value) || Number.isNaN(Date.parse(value))) {
        throw new Error(
          `Environment variable ${name} must be a YYYY-MM-DD date, received: "${value}"`
        );
      }
      return value;
    }, '');
  }

  function readEvidenceMode(): EvidenceMode {
    return read(() => {
      const value = getEnv('ATTACH_EVIDENCE', 'all').toLowerCase() as EvidenceMode;
      if (!EVIDENCE_MODES.includes(value)) {
        throw new Error(
          `Environment variable ATTACH_EVIDENCE must be one of ${EVIDENCE_MODES.join(' | ')}, received: "${value}"`
        );
      }
      return value;
    }, 'all');
  }

  const loaded: TestConfig = {
    baseUrl: read(() => getEnv('API_BASE_URL', 'https://fakestoreapi.com'), ''),
    productId: read(() => getNumberEnv('PRODUCT_ID'), 0),
    userId: read(() => getNumberEnv('USER_ID'), 0),
    cartId: read(() => getNumberEnv('CART_ID'), 0),
    limit: read(() => getNumberEnv('LIMIT'), 0),
    startDate: readDate('START_DATE'),
    endDate: readDate('END_DATE'),
    slaMs: read(() => getNumberEnv('API_SLA_MS', 3000), 0),
    attachEvidence: readEvidenceMode(),
  };

  if (errors.length > 0) {
    throw new Error(
      `Invalid test configuration (check .env or CI variables):\n  - ${errors.join('\n  - ')}`
    );
  }

  return Object.freeze(loaded);
}

/** Validated, read-only test configuration shared by the Playwright config, fixtures, and specs. */
export const config: Readonly<TestConfig> = loadConfig();

/**
 * Login credentials are read on demand rather than at startup, so a missing secret
 * (for example on a fork's pull request) fails only the tests that log in.
 */
export function getCredentials(): { username: string; password: string } {
  return {
    username: getEnv('API_USERNAME'),
    password: getEnv('API_PASSWORD'),
  };
}
