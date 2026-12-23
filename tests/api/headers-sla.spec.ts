import { test, expect, getLastDurationMs } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { assertJsonHeaderAndSla } from '../../utils/assertions';
import { getNumberEnv } from '../../utils/env';

test.describe('Response Headers & SLA API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const PRODUCT_ID = getNumberEnv('PRODUCT_ID');
  const USER_ID = getNumberEnv('USER_ID');
  const CART_ID = getNumberEnv('CART_ID');
  const MAX_RESPONSE_TIME_MS = getNumberEnv('API_SLA_MS', 3000);

  const getEndpoints = [
    { name: 'GET All Products', path: Routes.GET_ALL_PRODUCTS },
    {
      name: 'GET Product by ID',
      path: buildRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID }),
    },
    { name: 'GET All Categories', path: Routes.GET_ALL_CATEGORIES },
    { name: 'GET All Users', path: Routes.GET_ALL_USERS },
    {
      name: 'GET User by ID',
      path: buildRoute(Routes.GET_USER_BY_ID, { id: USER_ID }),
    },
    { name: 'GET All Carts', path: Routes.GET_ALL_CARTS },
    {
      name: 'GET Cart by ID',
      path: buildRoute(Routes.GET_CART_BY_ID, { id: CART_ID }),
    },
  ];

  // ---------------------------------------------------------
  // GET Endpoints - Content-Type Header & SLA
  // ---------------------------------------------------------
  for (const endpoint of getEndpoints) {
    test(`${endpoint.name} returns JSON header within SLA`, { tag: ['@regression'] }, async ({
      request,
    }, testInfo) => {
      const response = await request.get(endpoint.path);
      const elapsedMs = getLastDurationMs(testInfo);

      expect(response.status(), `Expected HTTP 200 for ${endpoint.name}`).toBe(200);
      assertJsonHeaderAndSla(response, elapsedMs, MAX_RESPONSE_TIME_MS, endpoint.name);
    });
  }

  // ---------------------------------------------------------
  // POST Login - Content-Type Header & SLA
  // ---------------------------------------------------------
  test('POST Login returns JSON header within SLA', { tag: ['@regression'] }, async ({
    request,
    loginPayload,
  }, testInfo) => {
    const response = await request.post(Routes.AUTH_LOGIN, { data: loginPayload });
    const elapsedMs = getLastDurationMs(testInfo);

    expect(response.status(), 'Expected HTTP 201 for valid login').toBe(201);
    assertJsonHeaderAndSla(response, elapsedMs, MAX_RESPONSE_TIME_MS, 'POST Login');
  });
});
