import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { Schemas } from '../../api/schemas';
import { Cart, CartPayload } from '../../api/types';
import { allureMeta } from '../../utils/allure';
import { assertMatchesSchema, assertSortedIds } from '../../utils/assertions';
import { config } from '../../utils/config';

test.describe('Carts API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const CART_ID = config.cartId;
  const USER_ID = config.userId;
  const LIMIT = config.limit;
  const START_DATE = config.startDate;
  const END_DATE = config.endDate;

  // ---------------------------------------------------------
  // GET - All Carts
  // ---------------------------------------------------------
  test(
    'GET - All Carts',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_CART_001', 'Carts API', 'Read Carts', 'critical'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_CARTS);

      expect(response.status(), 'Expected HTTP 200 when retrieving all carts').toBe(200);

      const carts: Cart[] = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      expect(carts.length, 'Cart list should not be empty').toBeGreaterThan(0);
    }
  );

  // ---------------------------------------------------------
  // GET - Cart by ID
  // ---------------------------------------------------------
  test(
    'GET - Cart by ID',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_CART_002', 'Carts API', 'Read Carts', 'critical'),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_CART_BY_ID, { id: CART_ID }));

      expect(response.status(), `Expected HTTP 200 for cart ID ${CART_ID}`).toBe(200);

      const cart: Cart = await response.json();
      expect(cart.id, 'Returned cart ID should match requested ID').toBe(CART_ID);
      assertMatchesSchema(cart, Schemas.CART, 'Cart');
    }
  );

  // ---------------------------------------------------------
  // GET - Carts by Date Range
  // ---------------------------------------------------------
  test(
    'GET - Carts by Date Range',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_003', 'Carts API', 'Filter & Sort Carts', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(
        buildRoute(Routes.GET_CARTS_BY_DATE_RANGE, {
          startdate: START_DATE,
          enddate: END_DATE,
        })
      );

      expect(
        response.status(),
        `Expected HTTP 200 for date range ${START_DATE} to ${END_DATE}`
      ).toBe(200);

      const carts: Cart[] = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      expect(carts.length, 'Date range cart list should not be empty').toBeGreaterThan(0);

      // Date-only bounds (UTC): the range covers the whole END_DATE day, so a cart at
      // e.g. 2020-10-10T12:00:00Z still counts as "on or before" END_DATE.
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;
      const startOfRange = Date.parse(START_DATE);
      const endOfRangeExclusive = Date.parse(END_DATE) + ONE_DAY_MS;

      for (const cart of carts) {
        const cartTime = Date.parse(cart.date);
        expect(
          cartTime,
          `Cart ${cart.id} date (${cart.date}) should be on or after ${START_DATE}`
        ).toBeGreaterThanOrEqual(startOfRange);
        expect(
          cartTime,
          `Cart ${cart.id} date (${cart.date}) should be on or before ${END_DATE}`
        ).toBeLessThan(endOfRangeExclusive);
      }
    }
  );

  // ---------------------------------------------------------
  // GET - User Cart
  // ---------------------------------------------------------
  test(
    'GET - User Cart',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_004', 'Carts API', 'Filter & Sort Carts', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_USER_CART, { userId: USER_ID }));

      expect(response.status(), `Expected HTTP 200 for user ${USER_ID} carts`).toBe(200);

      const carts: Cart[] = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      expect(carts.length, `Expected at least one cart for user ${USER_ID}`).toBeGreaterThan(0);

      for (const cart of carts) {
        expect(cart.userId, `Cart ${cart.id} should belong to user ${USER_ID}`).toBe(USER_ID);
      }
    }
  );

  // ---------------------------------------------------------
  // GET - Carts with Limit
  // ---------------------------------------------------------
  test(
    'GET - Carts with Limit',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_005', 'Carts API', 'Filter & Sort Carts', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_CARTS_WITH_LIMIT, { limit: LIMIT }));

      expect(response.status(), `Expected HTTP 200 when limiting carts to ${LIMIT}`).toBe(200);

      const carts: Cart[] = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      expect(carts, `Expected exactly ${LIMIT} carts`).toHaveLength(LIMIT);
    }
  );

  // ---------------------------------------------------------
  // GET - Sort Carts Ascending
  // ---------------------------------------------------------
  test(
    'GET - Sort Carts Ascending',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_006', 'Carts API', 'Filter & Sort Carts', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_CARTS_SORTED, { order: testData.sortOrders.asc })
      );

      expect(response.status(), 'Expected HTTP 200 for ascending cart sort').toBe(200);

      const carts: Cart[] = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      assertSortedIds(carts, 'asc', 'Cart');
    }
  );

  // ---------------------------------------------------------
  // GET - Sort Carts Descending
  // ---------------------------------------------------------
  test(
    'GET - Sort Carts Descending',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_007', 'Carts API', 'Filter & Sort Carts', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_CARTS_SORTED, { order: testData.sortOrders.desc })
      );

      expect(response.status(), 'Expected HTTP 200 for descending cart sort').toBe(200);

      const carts: Cart[] = await response.json();
      expect(Array.isArray(carts), 'Response body should be an array').toBeTruthy();
      assertSortedIds(carts, 'desc', 'Cart');
    }
  );

  // ---------------------------------------------------------
  // POST - Create Cart
  // ---------------------------------------------------------
  test(
    'POST - Create Cart',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_008', 'Carts API', 'Cart CRUD', 'critical'),
    },
    async ({ request, testData }) => {
      const payload: CartPayload = {
        userId: USER_ID,
        ...testData.cart.create,
      };

      const response = await request.post(Routes.CREATE_CART, { data: payload });

      expect(response.status(), 'Expected HTTP 201 when creating a cart').toBe(201);

      const created: Cart = await response.json();
      expect(typeof created.id, 'Created cart should return a numeric id').toBe('number');
      expect(created.userId, 'Created cart userId should match payload').toBe(payload.userId);
      expect(created.products, 'Created cart products should match payload').toEqual(
        payload.products
      );
    }
  );

  // ---------------------------------------------------------
  // PUT - Update Cart
  // ---------------------------------------------------------
  test(
    'PUT - Update Cart',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_009', 'Carts API', 'Cart CRUD', 'critical'),
    },
    async ({ request, testData }) => {
      const payload: CartPayload = {
        userId: USER_ID,
        ...testData.cart.update,
      };

      const response = await request.put(buildRoute(Routes.UPDATE_CART, { id: CART_ID }), {
        data: payload,
      });

      expect(response.status(), `Expected HTTP 200 when updating cart ${CART_ID}`).toBe(200);

      const updated: Cart = await response.json();
      expect(updated.userId, 'Updated cart userId should match payload').toBe(payload.userId);
      expect(updated.products, 'Updated cart products and quantities should match payload').toEqual(
        payload.products
      );
    }
  );

  // ---------------------------------------------------------
  // DELETE - Delete Cart
  // ---------------------------------------------------------
  test(
    'DELETE - Delete Cart',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_CART_010', 'Carts API', 'Cart CRUD', 'critical'),
    },
    async ({ request }) => {
      const response = await request.delete(buildRoute(Routes.DELETE_CART, { id: CART_ID }));

      expect(response.status(), `Expected HTTP 200 when deleting cart ${CART_ID}`).toBe(200);

      const deleted: Cart = await response.json();
      expect(deleted.id, 'Deleted cart response should return the requested ID').toBe(CART_ID);
    }
  );
});
