import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { allureMeta } from '../../utils/allure';

test.describe('Negative & Edge-Case API Tests', () => {
  // ---------------------------------------------------------
  // Non-existent Resource IDs
  // ---------------------------------------------------------
  test(
    'GET - Non-existent Product ID returns empty response',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_001',
        'Negative & Edge-Case API',
        'Non-existent IDs',
        'normal'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCT_BY_ID, { id: testData.negative.nonExistentId })
      );

      expect(response.status(), 'FakeStore API returns HTTP 200 for unknown product ID').toBe(200);
      const bodyText = await response.text();
      expect(bodyText.trim(), 'Expected empty body for non-existent product ID').toBe('');
    }
  );

  test(
    'GET - Non-existent User ID returns null',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_002',
        'Negative & Edge-Case API',
        'Non-existent IDs',
        'normal'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_USER_BY_ID, { id: testData.negative.nonExistentId })
      );

      expect(response.status(), 'FakeStore API returns HTTP 200 for unknown user ID').toBe(200);
      const body = await response.json();
      expect(body, 'Expected null body for non-existent user ID').toBeNull();
    }
  );

  test(
    'GET - Non-existent Cart ID returns null',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_003',
        'Negative & Edge-Case API',
        'Non-existent IDs',
        'normal'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_CART_BY_ID, { id: testData.negative.nonExistentId })
      );

      expect(response.status(), 'FakeStore API returns HTTP 200 for unknown cart ID').toBe(200);
      const body = await response.json();
      expect(body, 'Expected null body for non-existent cart ID').toBeNull();
    }
  );

  // ---------------------------------------------------------
  // Missing / Malformed Auth Payload
  // ---------------------------------------------------------
  test(
    'POST - Login with empty payload returns 400',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_004',
        'Negative & Edge-Case API',
        'Malformed Payloads',
        'critical'
      ),
    },
    async ({ request }) => {
      const response = await request.post(Routes.AUTH_LOGIN, { data: {} });

      expect(response.status(), 'Expected HTTP 400 when username and password are missing').toBe(
        400
      );
      const bodyText = await response.text();
      expect(bodyText, 'Expected validation error mentioning missing credentials').toContain(
        'username and password are not provided'
      );
    }
  );

  // ---------------------------------------------------------
  // Boundary & Empty Filter Cases
  // ---------------------------------------------------------
  test(
    'GET - Products with limit=0 returns non-empty array',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_005',
        'Negative & Edge-Case API',
        'Boundary & Filters',
        'minor'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_WITH_LIMIT, { limit: testData.negative.zeroLimit })
      );

      expect(response.status(), 'Expected HTTP 200 for limit=0').toBe(200);
      const products = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(
        products.length,
        'FakeStore API treats limit=0 as returning all products'
      ).toBeGreaterThan(0);
    }
  );

  test(
    'GET - Carts with future date range returns empty array',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_006',
        'Negative & Edge-Case API',
        'Boundary & Filters',
        'minor'
      ),
    },
    async ({ request, testData }) => {
      const { startDate, endDate } = testData.negative.emptyDateRange;
      const response = await request.get(
        buildRoute(Routes.GET_CARTS_BY_DATE_RANGE, {
          startdate: startDate,
          enddate: endDate,
        })
      );

      expect(response.status(), 'Expected HTTP 200 for empty date range').toBe(200);
      const carts = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      expect(carts, 'Expected no carts in far-future date range').toEqual([]);
    }
  );

  test(
    'GET - Products by unknown category returns empty array',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_007',
        'Negative & Edge-Case API',
        'Boundary & Filters',
        'minor'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_BY_CATEGORY, { category: testData.negative.unknownCategory })
      );

      expect(response.status(), 'Expected HTTP 200 for unknown category').toBe(200);
      const products = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(products, 'Expected empty array for unknown category').toEqual([]);
    }
  );

  // ---------------------------------------------------------
  // Invalid Types, Negative Limit, Bad Sort, Malformed JSON & Missing Fields
  // ---------------------------------------------------------
  test(
    'GET - Invalid Product ID type returns empty response',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_011',
        'Negative & Edge-Case API',
        'Invalid Parameters',
        'normal'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCT_BY_ID, { id: testData.negative.invalidId })
      );

      expect(response.status(), 'FakeStore API returns HTTP 200 for non-numeric product ID').toBe(
        200
      );
      const bodyText = await response.text();
      expect(bodyText.trim(), 'Expected empty body for invalid product ID type').toBe('');
    }
  );

  test(
    'GET - Products with negative limit returns array',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_012',
        'Negative & Edge-Case API',
        'Invalid Parameters',
        'minor'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_WITH_LIMIT, { limit: testData.negative.negativeLimit })
      );

      expect(response.status(), 'FakeStore API returns HTTP 200 for negative limit').toBe(200);
      const products = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(products.length, 'Expected non-empty array for negative limit').toBeGreaterThan(0);
    }
  );

  test(
    'GET - Products with invalid sort value returns array',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_013',
        'Negative & Edge-Case API',
        'Invalid Parameters',
        'minor'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_SORTED, { order: testData.negative.invalidSort })
      );

      expect(response.status(), 'FakeStore API returns HTTP 200 for bad sort value').toBe(200);
      const products = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(
        products.length,
        'Expected non-empty product list for invalid sort value'
      ).toBeGreaterThan(0);
    }
  );

  test(
    'POST - Login with malformed JSON body returns 400',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_014',
        'Negative & Edge-Case API',
        'Malformed Payloads',
        'critical'
      ),
    },
    async ({ request, testData }) => {
      const response = await request.post(Routes.AUTH_LOGIN, {
        headers: { 'Content-Type': 'application/json' },
        data: testData.negative.malformedJson,
      });

      expect(response.status(), 'Expected HTTP 400 for malformed JSON body').toBe(400);
      const bodyText = await response.text();
      expect(bodyText, 'Expected Bad Request error message').toContain('Bad Request');
    }
  );

  test(
    'POST - Create Product accepts empty payload (mock behavior)',
    {
      tag: ['@regression'],
      annotation: allureMeta(
        'TC_NEG_015',
        'Negative & Edge-Case API',
        'Malformed Payloads',
        'minor'
      ),
    },
    async ({ request }) => {
      const response = await request.post(Routes.CREATE_PRODUCT, {
        data: {},
      });

      expect(
        response.status(),
        'FakeStore mock API returns HTTP 201 for empty product payload'
      ).toBe(201);
      const created = await response.json();
      expect(typeof created.id, 'Response should contain numeric id').toBe('number');
      expect(created.id, 'Returned id should be positive').toBeGreaterThan(0);
    }
  );
});
