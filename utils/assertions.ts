import { APIResponse, expect } from '@playwright/test';
import { DataProvider } from './dataReader';
import { JsonSchema, validateJsonSchema } from './schemaValidator';

/**
 * Verifies that an array of objects containing numeric `id` fields is sorted
 * in ascending or descending order.
 */
export function assertSortedIds(
  items: ReadonlyArray<{ id: number }>,
  order: 'asc' | 'desc',
  label: string
): void {
  const actualIds = items.map((item) => item.id);
  const expectedIds = [...actualIds].sort((a, b) => (order === 'asc' ? a - b : b - a));
  expect(actualIds, `${label} IDs should be sorted in ${order} order`).toEqual(expectedIds);
}

/**
 * Verifies that an HTTP response has a JSON content-type header and meets the SLA threshold.
 */
export function assertJsonHeaderAndSla(
  response: APIResponse,
  elapsedMs: number,
  maxResponseTimeMs: number,
  label: string
): void {
  const contentType = response.headers()['content-type'] ?? '';
  expect(
    contentType.toLowerCase(),
    `Expected JSON content-type header for ${label}, received "${contentType}"`
  ).toContain('application/json');

  expect(
    elapsedMs,
    `Expected ${label} to respond within ${maxResponseTimeMs}ms, took ${elapsedMs}ms`
  ).toBeLessThanOrEqual(maxResponseTimeMs);
}

/**
 * Array wrappers are cached per schema path so the same object is reused on every call,
 * letting the compiled-validator cache in schemaValidator.ts hit for collections too.
 */
const collectionSchemaCache = new Map<string, JsonSchema>();

function getCollectionSchema(schemaPath: string, itemSchema: JsonSchema): JsonSchema {
  let schema = collectionSchemaCache.get(schemaPath);
  if (!schema) {
    schema = { type: 'array', items: itemSchema };
    collectionSchemaCache.set(schemaPath, schema);
  }
  return schema;
}

/**
 * Validates parsed JSON data against a single-resource or array JSON schema file.
 */
export function assertMatchesSchema(
  data: unknown,
  schemaPath: string,
  label: string,
  isCollection = false
): void {
  const itemSchema = DataProvider.readJson<JsonSchema>(schemaPath);
  const schema: JsonSchema = isCollection
    ? getCollectionSchema(schemaPath, itemSchema)
    : itemSchema;
  const result = validateJsonSchema(data, schema);

  expect(
    result.valid,
    `${label} schema validation failed: ${result.errors.join('; ')}`
  ).toBeTruthy();
}
