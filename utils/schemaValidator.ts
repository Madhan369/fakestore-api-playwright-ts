import Ajv, { AnySchemaObject, ValidateFunction } from 'ajv';
import addFormats from 'ajv-formats';

export type JsonSchema = AnySchemaObject;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const validatorCache = new WeakMap<JsonSchema, ValidateFunction>();

function getValidator(schema: JsonSchema): ValidateFunction {
  let validate = validatorCache.get(schema);
  if (!validate) {
    validate = ajv.compile(schema);
    validatorCache.set(schema, validate);
  }
  return validate;
}

/**
 * Validates a parsed JSON response against a JSON Schema (Draft-07) using AJV + ajv-formats.
 * Compiled validators are cached per schema object for reuse across tests.
 */
export function validateJsonSchema(data: unknown, schema: JsonSchema): ValidationResult {
  const validate = getValidator(schema);
  const valid = Boolean(validate(data));

  if (valid) {
    return { valid: true, errors: [] };
  }

  const errors = (validate.errors ?? []).map((err) => {
    const location = err.instancePath || '$';
    return `${location}: ${err.message ?? 'schema validation error'}`;
  });

  return { valid: false, errors };
}
