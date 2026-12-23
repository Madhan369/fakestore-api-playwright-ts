import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { Schemas } from '../../api/schemas';
import { assertMatchesSchema } from '../../utils/assertions';
import { getNumberEnv } from '../../utils/env';

test.describe('JSON Schema Validation API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const PRODUCT_ID = getNumberEnv('PRODUCT_ID');
  const USER_ID = getNumberEnv('USER_ID');
  const CART_ID = getNumberEnv('CART_ID');

  // ---------------------------------------------------------
  // GET - Product Response Schema
  // ---------------------------------------------------------
  test('GET - Product Response Schema', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.get(buildRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID }));
    expect(response.status(), `Expected HTTP 200 for product ID ${PRODUCT_ID}`).toBe(200);

    assertMatchesSchema(await response.json(), Schemas.PRODUCT, 'Product');
  });

  // ---------------------------------------------------------
  // GET - User Response Schema
  // ---------------------------------------------------------
  test('GET - User Response Schema', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.get(buildRoute(Routes.GET_USER_BY_ID, { id: USER_ID }));
    expect(response.status(), `Expected HTTP 200 for user ID ${USER_ID}`).toBe(200);

    assertMatchesSchema(await response.json(), Schemas.USER, 'User');
  });

  // ---------------------------------------------------------
  // GET - Cart Response Schema
  // ---------------------------------------------------------
  test('GET - Cart Response Schema', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.get(buildRoute(Routes.GET_CART_BY_ID, { id: CART_ID }));
    expect(response.status(), `Expected HTTP 200 for cart ID ${CART_ID}`).toBe(200);

    assertMatchesSchema(await response.json(), Schemas.CART, 'Cart');
  });

  // ---------------------------------------------------------
  // Collection JSON Schema Validation
  // ---------------------------------------------------------
  test('GET - All Products conform to Product schema', { tag: ['@regression'] }, async ({
    request,
  }) => {
    const response = await request.get(Routes.GET_ALL_PRODUCTS);
    expect(response.status(), 'Expected HTTP 200 when retrieving all products').toBe(200);

    assertMatchesSchema(await response.json(), Schemas.PRODUCT, 'Products collection', true);
  });

  test('GET - All Users conform to User schema', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.get(Routes.GET_ALL_USERS);
    expect(response.status(), 'Expected HTTP 200 when retrieving all users').toBe(200);

    assertMatchesSchema(await response.json(), Schemas.USER, 'Users collection', true);
  });

  test('GET - All Carts conform to Cart schema', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.get(Routes.GET_ALL_CARTS);
    expect(response.status(), 'Expected HTTP 200 when retrieving all carts').toBe(200);

    assertMatchesSchema(await response.json(), Schemas.CART, 'Carts collection', true);
  });
});
