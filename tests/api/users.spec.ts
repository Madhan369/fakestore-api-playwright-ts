import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { Schemas } from '../../api/schemas';
import { User } from '../../api/types';
import { allureMeta } from '../../utils/allure';
import { assertMatchesSchema, assertSortedIds } from '../../utils/assertions';
import { config } from '../../utils/config';

test.describe('Users API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const USER_ID = config.userId;
  const LIMIT = config.limit;

  // ---------------------------------------------------------
  // GET - All Users
  // ---------------------------------------------------------
  test(
    'GET - All Users',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_USER_001', 'Users API', 'Read Users', 'critical'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_USERS);

      expect(response.status(), 'Expected HTTP 200 when retrieving all users').toBe(200);

      const users: User[] = await response.json();
      expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
      expect(users.length, 'User list should not be empty').toBeGreaterThan(0);
    }
  );

  // ---------------------------------------------------------
  // GET - User by ID
  // ---------------------------------------------------------
  test(
    'GET - User by ID',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_USER_002', 'Users API', 'Read Users', 'critical'),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_USER_BY_ID, { id: USER_ID }));

      expect(response.status(), `Expected HTTP 200 for user ID ${USER_ID}`).toBe(200);

      const user: User = await response.json();
      expect(user.id, 'Returned user ID should match requested ID').toBe(USER_ID);
      assertMatchesSchema(user, Schemas.USER, 'User');
    }
  );

  // ---------------------------------------------------------
  // GET - Users with Limit
  // ---------------------------------------------------------
  test(
    'GET - Users with Limit',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_USER_003', 'Users API', 'Filter & Sort Users', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_USERS_WITH_LIMIT, { limit: LIMIT }));

      expect(response.status(), `Expected HTTP 200 when limiting users to ${LIMIT}`).toBe(200);

      const users: User[] = await response.json();
      expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
      expect(users, `Expected exactly ${LIMIT} users`).toHaveLength(LIMIT);
    }
  );

  // ---------------------------------------------------------
  // GET - Sort Users Ascending
  // ---------------------------------------------------------
  test(
    'GET - Sort Users Ascending',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_USER_004', 'Users API', 'Filter & Sort Users', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_USERS_SORTED, { order: testData.sortOrders.asc })
      );

      expect(response.status(), 'Expected HTTP 200 for ascending user sort').toBe(200);

      const users: User[] = await response.json();
      expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
      assertSortedIds(users, 'asc', 'User');
    }
  );

  // ---------------------------------------------------------
  // GET - Sort Users Descending
  // ---------------------------------------------------------
  test(
    'GET - Sort Users Descending',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_USER_005', 'Users API', 'Filter & Sort Users', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_USERS_SORTED, { order: testData.sortOrders.desc })
      );

      expect(response.status(), 'Expected HTTP 200 for descending user sort').toBe(200);

      const users: User[] = await response.json();
      expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
      assertSortedIds(users, 'desc', 'User');
    }
  );

  // ---------------------------------------------------------
  // POST - Create User
  // ---------------------------------------------------------
  test(
    'POST - Create User',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_USER_006', 'Users API', 'User CRUD', 'critical'),
    },
    async ({ request, testData }) => {
      const payload = testData.user.create;
      const response = await request.post(Routes.CREATE_USER, { data: payload });

      expect(response.status(), 'Expected HTTP 201 when creating a user').toBe(201);

      // FakeStore API returns only { id } on POST /users (does not echo submitted fields).
      const created: { id: number } = await response.json();
      expect(typeof created.id, 'Created user should return a numeric id').toBe('number');
      expect(created.id, 'Created user id should be positive').toBeGreaterThan(0);
    }
  );

  // ---------------------------------------------------------
  // PUT - Update User
  // ---------------------------------------------------------
  test(
    'PUT - Update User',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_USER_007', 'Users API', 'User CRUD', 'critical'),
    },
    async ({ request, testData }) => {
      const payload = testData.user.update;
      const response = await request.put(buildRoute(Routes.UPDATE_USER, { id: USER_ID }), {
        data: payload,
      });

      expect(response.status(), `Expected HTTP 200 when updating user ${USER_ID}`).toBe(200);

      const updated: User = await response.json();
      expect(updated.email, 'Updated user email should match payload').toBe(payload.email);
      expect(updated.username, 'Updated user username should match payload').toBe(payload.username);
      expect(updated.phone, 'Updated user phone should match payload').toBe(payload.phone);
    }
  );

  // ---------------------------------------------------------
  // DELETE - Delete User
  // ---------------------------------------------------------
  test(
    'DELETE - Delete User',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_USER_008', 'Users API', 'User CRUD', 'critical'),
    },
    async ({ request }) => {
      const response = await request.delete(buildRoute(Routes.DELETE_USER, { id: USER_ID }));

      expect(response.status(), `Expected HTTP 200 when deleting user ${USER_ID}`).toBe(200);

      const deleted: User = await response.json();
      expect(deleted.id, 'Deleted user response should return the requested ID').toBe(USER_ID);
    }
  );
});
