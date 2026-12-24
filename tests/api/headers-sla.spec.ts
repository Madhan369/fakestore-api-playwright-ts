import { test, expect, getLastDurationMs } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { allureMeta } from '../../utils/allure';
import { assertJsonHeaderAndSla } from '../../utils/assertions';
import { config } from '../../utils/config';

test.describe('Response Headers & SLA API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const PRODUCT_ID = config.productId;
  const USER_ID = config.userId;
  const CART_ID = config.cartId;
  const MAX_RESPONSE_TIME_MS = config.slaMs;

  const getEndpoints = [
    { tcId: 'TC_SLA_001', name: 'GET All Products', path: Routes.GET_ALL_PRODUCTS },
    {
      tcId: 'TC_SLA_002',
      name: 'GET Product by ID',
      path: buildRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID }),
    },
    { tcId: 'TC_SLA_003', name: 'GET All Categories', path: Routes.GET_ALL_CATEGORIES },
    { tcId: 'TC_SLA_004', name: 'GET All Users', path: Routes.GET_ALL_USERS },
    {
      tcId: 'TC_SLA_005',
      name: 'GET User by ID',
      path: buildRoute(Routes.GET_USER_BY_ID, { id: USER_ID }),
    },
    { tcId: 'TC_SLA_006', name: 'GET All Carts', path: Routes.GET_ALL_CARTS },
    {
      tcId: 'TC_SLA_007',
      name: 'GET Cart by ID',
      path: buildRoute(Routes.GET_CART_BY_ID, { id: CART_ID }),
    },
  ];

  // ---------------------------------------------------------
  // GET Endpoints - Content-Type Header & SLA
  // ---------------------------------------------------------
  for (const endpoint of getEndpoints) {
    test(
      `${endpoint.name} returns JSON header within SLA`,
      {
        tag: ['@regression'],
        annotation: allureMeta(endpoint.tcId, 'Response Headers & SLA', 'GET SLA', 'minor'),
      },
      async ({ request }, testInfo) => {
        const response = await request.get(endpoint.path);
        const elapsedMs = getLastDurationMs(testInfo);

        expect(response.status(), `Expected HTTP 200 for ${endpoint.name}`).toBe(200);
        assertJsonHeaderAndSla(response, elapsedMs, MAX_RESPONSE_TIME_MS, endpoint.name);
      }
    );
  }

  // ---------------------------------------------------------
  // POST Login - Content-Type Header & SLA
  // ---------------------------------------------------------
  test(
    'POST Login returns JSON header within SLA',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_SLA_008', 'Response Headers & SLA', 'POST SLA', 'minor'),
    },
    async ({ request, loginPayload }, testInfo) => {
      const response = await request.post(Routes.AUTH_LOGIN, { data: loginPayload });
      const elapsedMs = getLastDurationMs(testInfo);

      expect(response.status(), 'Expected HTTP 201 for valid login').toBe(201);
      assertJsonHeaderAndSla(response, elapsedMs, MAX_RESPONSE_TIME_MS, 'POST Login');
    }
  );
});
