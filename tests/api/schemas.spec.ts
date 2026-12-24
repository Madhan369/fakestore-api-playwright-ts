import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { Schemas } from '../../api/schemas';
import { allureMeta } from '../../utils/allure';
import { assertMatchesSchema } from '../../utils/assertions';
import { config } from '../../utils/config';

test.describe('JSON Schema Validation API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const PRODUCT_ID = config.productId;
  const USER_ID = config.userId;
  const CART_ID = config.cartId;

  // ---------------------------------------------------------
  // GET - Product Response Schema
  // ---------------------------------------------------------
  test(
    'GET - Product Response Schema',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_SCHEMA_001',
        'JSON Schema Validation',
        'Single Resource',
        'normal'
      ),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID }));
      expect(response.status(), `Expected HTTP 200 for product ID ${PRODUCT_ID}`).toBe(200);

      assertMatchesSchema(await response.json(), Schemas.PRODUCT, 'Product');
    }
  );

  // ---------------------------------------------------------
  // GET - User Response Schema
  // ---------------------------------------------------------
  test(
    'GET - User Response Schema',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_SCHEMA_002',
        'JSON Schema Validation',
        'Single Resource',
        'normal'
      ),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_USER_BY_ID, { id: USER_ID }));
      expect(response.status(), `Expected HTTP 200 for user ID ${USER_ID}`).toBe(200);

      assertMatchesSchema(await response.json(), Schemas.USER, 'User');
    }
  );

  // ---------------------------------------------------------
  // GET - Cart Response Schema
  // ---------------------------------------------------------
  test(
    'GET - Cart Response Schema',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_SCHEMA_003',
        'JSON Schema Validation',
        'Single Resource',
        'normal'
      ),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_CART_BY_ID, { id: CART_ID }));
      expect(response.status(), `Expected HTTP 200 for cart ID ${CART_ID}`).toBe(200);

      assertMatchesSchema(await response.json(), Schemas.CART, 'Cart');
    }
  );

  // ---------------------------------------------------------
  // Collection JSON Schema Validation
  // ---------------------------------------------------------
  test(
    'GET - All Products conform to Product schema',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_NEG_008', 'JSON Schema Validation', 'Collection Schema', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_PRODUCTS);
      expect(response.status(), 'Expected HTTP 200 when retrieving all products').toBe(200);

      assertMatchesSchema(await response.json(), Schemas.PRODUCT, 'Products collection', true);
    }
  );

  test(
    'GET - All Users conform to User schema',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_NEG_009', 'JSON Schema Validation', 'Collection Schema', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_USERS);
      expect(response.status(), 'Expected HTTP 200 when retrieving all users').toBe(200);

      assertMatchesSchema(await response.json(), Schemas.USER, 'Users collection', true);
    }
  );

  test(
    'GET - All Carts conform to Cart schema',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_NEG_010', 'JSON Schema Validation', 'Collection Schema', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_CARTS);
      expect(response.status(), 'Expected HTTP 200 when retrieving all carts').toBe(200);

      assertMatchesSchema(await response.json(), Schemas.CART, 'Carts collection', true);
    }
  );
});
