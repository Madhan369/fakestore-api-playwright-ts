import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { CartPayload } from '../../api/types';
import { allureMeta } from '../../utils/allure';
import { config } from '../../utils/config';

/**
 * Note: FakeStore API is a mock REST API that does not persist mutations (POST/PUT/DELETE).
 * Therefore, these workflows verify the HTTP contract and chain returned IDs through
 * Create -> Update -> Delete without intermediate GET read-back checks, which would not
 * reflect newly created or updated data.
 */
test.describe('End-to-End CRUD Workflow API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const USER_ID = config.userId;

  // ---------------------------------------------------------
  // TC_WF_001 - Product CRUD Workflow
  // ---------------------------------------------------------
  test(
    'Product CRUD Workflow',
    {
      tag: ['@end-to-end'],
      annotation: allureMeta(
        'TC_WF_001',
        'End-to-End CRUD Workflows',
        'Product Lifecycle',
        'blocker'
      ),
    },
    async ({ request, testData }) => {
      let createdProductId = 0;

      await test.step('1) Create product', async () => {
        const response = await request.post(Routes.CREATE_PRODUCT, {
          data: testData.product.create,
        });
        expect(response.status(), 'Expected HTTP 201 when creating product').toBe(201);

        const created = await response.json();
        expect(typeof created.id, 'Created product ID should be a number').toBe('number');
        createdProductId = created.id;
      });

      await test.step('2) Update created product', async () => {
        const response = await request.put(
          buildRoute(Routes.UPDATE_PRODUCT, { id: createdProductId }),
          { data: testData.product.update }
        );
        expect(
          response.status(),
          `Expected HTTP 200 when updating product ${createdProductId}`
        ).toBe(200);

        const updated = await response.json();
        expect(updated.id, 'Updated product ID should match created ID').toBe(createdProductId);
        expect(updated.title, 'Updated product title should match payload').toBe(
          testData.product.update.title
        );
        expect(updated.price, 'Updated product price should match payload').toBe(
          testData.product.update.price
        );
        expect(updated.category, 'Updated product category should match payload').toBe(
          testData.product.update.category
        );
      });

      await test.step('3) Delete created product', async () => {
        const response = await request.delete(
          buildRoute(Routes.DELETE_PRODUCT, { id: createdProductId })
        );
        expect(
          response.status(),
          `Expected HTTP 200 when deleting product ${createdProductId}`
        ).toBe(200);
      });
    }
  );

  // ---------------------------------------------------------
  // TC_WF_002 - User CRUD Workflow
  // ---------------------------------------------------------
  test(
    'User CRUD Workflow',
    {
      tag: ['@end-to-end'],
      annotation: allureMeta('TC_WF_002', 'End-to-End CRUD Workflows', 'User Lifecycle', 'blocker'),
    },
    async ({ request, testData }) => {
      let createdUserId = 0;

      await test.step('1) Create user', async () => {
        const response = await request.post(Routes.CREATE_USER, {
          data: testData.user.create,
        });
        expect(response.status(), 'Expected HTTP 201 when creating user').toBe(201);

        const created = await response.json();
        expect(typeof created.id, 'Created user ID should be a number').toBe('number');
        createdUserId = created.id;
      });

      await test.step('2) Update created user', async () => {
        const response = await request.put(buildRoute(Routes.UPDATE_USER, { id: createdUserId }), {
          data: testData.user.update,
        });
        expect(response.status(), `Expected HTTP 200 when updating user ${createdUserId}`).toBe(
          200
        );

        const updated = await response.json();
        expect(updated.email, 'Updated user email should match payload').toBe(
          testData.user.update.email
        );
        expect(updated.username, 'Updated user username should match payload').toBe(
          testData.user.update.username
        );
        expect(updated.phone, 'Updated user phone should match payload').toBe(
          testData.user.update.phone
        );
      });

      await test.step('3) Delete created user', async () => {
        const response = await request.delete(
          buildRoute(Routes.DELETE_USER, { id: createdUserId })
        );
        expect(response.status(), `Expected HTTP 200 when deleting user ${createdUserId}`).toBe(
          200
        );
      });
    }
  );

  // ---------------------------------------------------------
  // TC_WF_003 - Cart CRUD Workflow
  // ---------------------------------------------------------
  test(
    'Cart CRUD Workflow',
    {
      tag: ['@end-to-end'],
      annotation: allureMeta('TC_WF_003', 'End-to-End CRUD Workflows', 'Cart Lifecycle', 'blocker'),
    },
    async ({ request, testData }) => {
      let createdCartId = 0;

      await test.step('1) Create cart', async () => {
        const createPayload: CartPayload = {
          userId: USER_ID,
          ...testData.cart.create,
        };
        const response = await request.post(Routes.CREATE_CART, { data: createPayload });
        expect(response.status(), 'Expected HTTP 201 when creating cart').toBe(201);

        const created = await response.json();
        expect(typeof created.id, 'Created cart ID should be a number').toBe('number');
        expect(created.userId, 'Created cart userId should match payload').toBe(
          createPayload.userId
        );
        expect(created.products, 'Created cart products should match payload').toEqual(
          createPayload.products
        );
        createdCartId = created.id;
      });

      await test.step('2) Update created cart', async () => {
        const updatePayload: CartPayload = {
          userId: USER_ID,
          ...testData.cart.update,
        };
        const response = await request.put(buildRoute(Routes.UPDATE_CART, { id: createdCartId }), {
          data: updatePayload,
        });
        expect(response.status(), `Expected HTTP 200 when updating cart ${createdCartId}`).toBe(
          200
        );

        const updated = await response.json();
        expect(updated.userId, 'Updated cart userId should match payload').toBe(
          updatePayload.userId
        );
        expect(
          updated.products,
          'Updated cart products and quantities should match payload'
        ).toEqual(updatePayload.products);
      });

      await test.step('3) Delete created cart', async () => {
        const response = await request.delete(
          buildRoute(Routes.DELETE_CART, { id: createdCartId })
        );
        expect(response.status(), `Expected HTTP 200 when deleting cart ${createdCartId}`).toBe(
          200
        );
      });
    }
  );
});
