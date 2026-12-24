import { test, expect } from '../../fixtures/apiFixtures';
import { Routes } from '../../api/endpoints/routes';
import { allureMeta } from '../../utils/allure';
import { extractErrorMessage } from '../../utils/http';

test.describe('Authentication API Tests', () => {
  // ---------------------------------------------------------
  // POST - Successful Login
  // ---------------------------------------------------------
  test(
    'POST - Successful Login',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_AUTH_001', 'Authentication API', 'Login', 'blocker'),
    },
    async ({ request, loginPayload }) => {
      const response = await request.post(Routes.AUTH_LOGIN, { data: loginPayload });

      expect(response.status(), 'Expected HTTP 201 for valid login credentials').toBe(201);

      const body = await response.json();
      expect(body, 'Response body should contain token property').toHaveProperty('token');
      expect(typeof body.token, 'Auth token should be a string').toBe('string');
      expect(body.token.trim().length, 'Auth token should be non-empty').toBeGreaterThan(0);
    }
  );

  // ---------------------------------------------------------
  // POST - Invalid Login
  // ---------------------------------------------------------
  test(
    'POST - Invalid Login',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_AUTH_002', 'Authentication API', 'Invalid Login', 'critical'),
    },
    async ({ request, testData }) => {
      const response = await request.post(Routes.AUTH_LOGIN, {
        data: testData.invalidLogin,
      });

      expect(response.status(), 'Expected HTTP 401 for invalid login credentials').toBe(401);

      const errorMessage = await extractErrorMessage(response);
      expect(errorMessage, 'Expected authentication error message for invalid credentials').toBe(
        'username or password is incorrect'
      );
    }
  );
});
