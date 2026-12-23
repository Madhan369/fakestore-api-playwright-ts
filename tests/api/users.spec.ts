import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { Schemas } from '../../api/schemas';
import { User } from '../../api/types';
import { assertMatchesSchema, assertSortedIds } from '../../utils/assertions';
import { getNumberEnv } from '../../utils/env';

test.describe('Users API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const USER_ID = getNumberEnv('USER_ID');
  const LIMIT = getNumberEnv('LIMIT');

  // ---------------------------------------------------------
  // GET - All Users
  // ---------------------------------------------------------
  test('GET - All Users', { tag: ['@sanity'] }, async ({ request }) => {
    const response = await request.get(Routes.GET_ALL_USERS);

    expect(response.status(), 'Expected HTTP 200 when retrieving all users').toBe(200);

    const users: User[] = await response.json();
    expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
    expect(users.length, 'User list should not be empty').toBeGreaterThan(0);
  });

  // ---------------------------------------------------------
  // GET - User by ID
  // ---------------------------------------------------------
  test('GET - User by ID', { tag: ['@sanity'] }, async ({ request }) => {
    const response = await request.get(buildRoute(Routes.GET_USER_BY_ID, { id: USER_ID }));

    expect(response.status(), `Expected HTTP 200 for user ID ${USER_ID}`).toBe(200);

    const user: User = await response.json();
    expect(user.id, 'Returned user ID should match requested ID').toBe(USER_ID);
    assertMatchesSchema(user, Schemas.USER, 'User');
  });

  // ---------------------------------------------------------
  // GET - Users with Limit
  // ---------------------------------------------------------
  test('GET - Users with Limit', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.get(buildRoute(Routes.GET_USERS_WITH_LIMIT, { limit: LIMIT }));

    expect(response.status(), `Expected HTTP 200 when limiting users to ${LIMIT}`).toBe(200);

    const users: User[] = await response.json();
    expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
    expect(users.length, `Expected exactly ${LIMIT} users`).toBe(LIMIT);
  });

  // ---------------------------------------------------------
  // GET - Sort Users Ascending
  // ---------------------------------------------------------
  test('GET - Sort Users Ascending', { tag: ['@regression'] }, async ({ request, testData }) => {
    const response = await request.get(
      buildRoute(Routes.GET_USERS_SORTED, { order: testData.sortOrders.asc })
    );

    expect(response.status(), 'Expected HTTP 200 for ascending user sort').toBe(200);

    const users: User[] = await response.json();
    expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
    assertSortedIds(users, 'asc', 'User');
  });

  // ---------------------------------------------------------
  // GET - Sort Users Descending
  // ---------------------------------------------------------
  test('GET - Sort Users Descending', { tag: ['@regression'] }, async ({ request, testData }) => {
    const response = await request.get(
      buildRoute(Routes.GET_USERS_SORTED, { order: testData.sortOrders.desc })
    );

    expect(response.status(), 'Expected HTTP 200 for descending user sort').toBe(200);

    const users: User[] = await response.json();
    expect(Array.isArray(users), 'Response body should be an array').toBeTruthy();
    assertSortedIds(users, 'desc', 'User');
  });

  // ---------------------------------------------------------
  // POST - Create User
  // ---------------------------------------------------------
  test('POST - Create User', { tag: ['@regression'] }, async ({ request, testData }) => {
    const payload = testData.user.create;
    const response = await request.post(Routes.CREATE_USER, { data: payload });

    expect(response.status(), 'Expected HTTP 201 when creating a user').toBe(201);

    const created: Partial<User> = await response.json();
    expect(typeof created.id, 'Created user should return a numeric id').toBe('number');
    expect(created.id as number, 'Created user id should be positive').toBeGreaterThan(0);

    // FakeStore API returns only { id } on POST /users; verify echoed fields when present.
    if (created.email !== undefined) {
      expect(created.email, 'Created user email should match payload').toBe(payload.email);
    }
    if (created.username !== undefined) {
      expect(created.username, 'Created user username should match payload').toBe(payload.username);
    }
  });

  // ---------------------------------------------------------
  // PUT - Update User
  // ---------------------------------------------------------
  test('PUT - Update User', { tag: ['@regression'] }, async ({ request, testData }) => {
    const payload = testData.user.update;
    const response = await request.put(buildRoute(Routes.UPDATE_USER, { id: USER_ID }), {
      data: payload,
    });

    expect(response.status(), `Expected HTTP 200 when updating user ${USER_ID}`).toBe(200);

    const updated: User = await response.json();
    expect(updated.email, 'Updated user email should match payload').toBe(payload.email);
    expect(updated.username, 'Updated user username should match payload').toBe(payload.username);
    expect(updated.phone, 'Updated user phone should match payload').toBe(payload.phone);
  });

  // ---------------------------------------------------------
  // DELETE - Delete User
  // ---------------------------------------------------------
  test('DELETE - Delete User', { tag: ['@regression'] }, async ({ request }) => {
    const response = await request.delete(buildRoute(Routes.DELETE_USER, { id: USER_ID }));

    expect(response.status(), `Expected HTTP 200 when deleting user ${USER_ID}`).toBe(200);

    const deleted: User = await response.json();
    expect(deleted.id, 'Deleted user response should return the requested ID').toBe(USER_ID);
  });
});
