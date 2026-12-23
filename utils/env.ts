import fs from 'node:fs';
import path from 'node:path';

let loaded = false;
const envFileValues = new Map<string, string>();

/**
 * Loads environment variables from the project root `.env` file.
 * Existing `process.env` values always take precedence over `.env`.
 */
export function loadEnv(): void {
  if (loaded) return;

  const envPath = path.resolve(process.cwd(), '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf-8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;

      const separatorIndex = line.indexOf('=');
      if (separatorIndex <= 0) continue;

      const key = line.slice(0, separatorIndex).trim();
      let value = line.slice(separatorIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }

      envFileValues.set(key, value);
      if (process.env[key] === undefined) {
        process.env[key] = value;
      }
    }
  }
  loaded = true;
}

/**
 * Returns a required environment variable as a non-empty string.
 * Real environment variables (`process.env`) take precedence over `.env` values.
 */
export function getEnv(name: string, fallback?: string): string {
  loadEnv();
  const value = process.env[name] ?? envFileValues.get(name);
  if (value !== undefined && value !== '') {
    return value;
  }
  if (fallback !== undefined) {
    return fallback;
  }
  throw new Error(`Missing required environment variable: ${name}`);
}

/**
 * Returns an environment variable parsed as a finite number.
 */
export function getNumberEnv(name: string, fallback?: number): number {
  const raw = getEnv(name, fallback !== undefined ? String(fallback) : undefined);
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) {
    throw new Error(`Environment variable ${name} must be a valid number, received: "${raw}"`);
  }
  return parsed;
}
