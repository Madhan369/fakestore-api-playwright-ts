import { test, expect } from '../../fixtures/apiFixtures';
import { Routes, buildRoute } from '../../api/endpoints/routes';
import { Schemas } from '../../api/schemas';
import { Product } from '../../api/types';
import { allureMeta } from '../../utils/allure';
import { assertMatchesSchema, assertSortedIds } from '../../utils/assertions';
import { config } from '../../utils/config';

test.describe('Products API Tests', () => {
  // ---------------------------------------------------------
  // Configuration
  // ---------------------------------------------------------
  const PRODUCT_ID = config.productId;
  const LIMIT = config.limit;

  // ---------------------------------------------------------
  // GET - All Products
  // ---------------------------------------------------------
  test(
    'GET - All Products',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_PROD_001', 'Products API', 'Read Products', 'critical'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_PRODUCTS);

      expect(response.status(), 'Expected HTTP 200 when retrieving all products').toBe(200);

      const products: Product[] = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(products.length, 'Product list should not be empty').toBeGreaterThan(0);
      assertMatchesSchema(products, Schemas.PRODUCT, 'Products collection', true);
    }
  );

  // ---------------------------------------------------------
  // GET - Product by ID
  // ---------------------------------------------------------
  test(
    'GET - Product by ID',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_PROD_002', 'Products API', 'Read Products', 'critical'),
    },
    async ({ request }) => {
      const response = await request.get(buildRoute(Routes.GET_PRODUCT_BY_ID, { id: PRODUCT_ID }));

      expect(response.status(), `Expected HTTP 200 for product ID ${PRODUCT_ID}`).toBe(200);

      const product: Product = await response.json();
      expect(product.id, 'Returned product ID should match requested ID').toBe(PRODUCT_ID);
      assertMatchesSchema(product, Schemas.PRODUCT, 'Product');
    }
  );

  // ---------------------------------------------------------
  // GET - Products with Limit
  // ---------------------------------------------------------
  test(
    'GET - Products with Limit',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_003', 'Products API', 'Filter & Sort Products', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_WITH_LIMIT, { limit: LIMIT })
      );

      expect(response.status(), `Expected HTTP 200 when limiting products to ${LIMIT}`).toBe(200);

      const products: Product[] = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(products, `Expected exactly ${LIMIT} products`).toHaveLength(LIMIT);
    }
  );

  // ---------------------------------------------------------
  // GET - Sort Products Ascending
  // ---------------------------------------------------------
  test(
    'GET - Sort Products Ascending',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_004', 'Products API', 'Filter & Sort Products', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_SORTED, { order: testData.sortOrders.asc })
      );

      expect(response.status(), 'Expected HTTP 200 for ascending product sort').toBe(200);

      const products: Product[] = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      assertSortedIds(products, 'asc', 'Product');
    }
  );

  // ---------------------------------------------------------
  // GET - Sort Products Descending
  // ---------------------------------------------------------
  test(
    'GET - Sort Products Descending',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_005', 'Products API', 'Filter & Sort Products', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_SORTED, { order: testData.sortOrders.desc })
      );

      expect(response.status(), 'Expected HTTP 200 for descending product sort').toBe(200);

      const products: Product[] = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      assertSortedIds(products, 'desc', 'Product');
    }
  );

  // ---------------------------------------------------------
  // GET - All Product Categories
  // ---------------------------------------------------------
  test(
    'GET - All Product Categories',
    {
      tag: ['@sanity'],
      annotation: allureMeta('TC_PROD_006', 'Products API', 'Categories', 'normal'),
    },
    async ({ request }) => {
      const response = await request.get(Routes.GET_ALL_CATEGORIES);

      expect(response.status(), 'Expected HTTP 200 when retrieving product categories').toBe(200);

      const categories: string[] = await response.json();
      expect(Array.isArray(categories), 'Categories response should be an array').toBeTruthy();
      expect(categories.length, 'Categories array should not be empty').toBeGreaterThan(0);
      for (const category of categories) {
        expect(typeof category, 'Each category should be a string').toBe('string');
        expect(category.length, 'Category name should be non-empty').toBeGreaterThan(0);
      }
    }
  );

  // ---------------------------------------------------------
  // GET - Products by Category
  // ---------------------------------------------------------
  test(
    'GET - Products by Category',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_007', 'Products API', 'Categories', 'normal'),
    },
    async ({ request, testData }) => {
      const response = await request.get(
        buildRoute(Routes.GET_PRODUCTS_BY_CATEGORY, { category: testData.category })
      );

      expect(
        response.status(),
        `Expected HTTP 200 when fetching products for category "${testData.category}"`
      ).toBe(200);

      const products: Product[] = await response.json();
      expect(Array.isArray(products), 'Response body should be an array').toBeTruthy();
      expect(products.length, 'Category product list should not be empty').toBeGreaterThan(0);

      for (const product of products) {
        expect(
          product.category,
          `Product ${product.id} should belong to category "${testData.category}"`
        ).toBe(testData.category);
      }
    }
  );

  // ---------------------------------------------------------
  // POST - Create Product
  // ---------------------------------------------------------
  test(
    'POST - Create Product',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_008', 'Products API', 'Product CRUD', 'critical'),
    },
    async ({ request, testData }) => {
      const payload = testData.product.create;
      const response = await request.post(Routes.CREATE_PRODUCT, { data: payload });

      expect(response.status(), 'Expected HTTP 201 when creating a product').toBe(201);

      const created: Product = await response.json();
      expect(typeof created.id, 'Created product should return a numeric id').toBe('number');
      expect(created.title, 'Created product title should match payload').toBe(payload.title);
      expect(created.price, 'Created product price should match payload').toBe(payload.price);
      expect(created.description, 'Created product description should match payload').toBe(
        payload.description
      );
      expect(created.category, 'Created product category should match payload').toBe(
        payload.category
      );
      expect(created.image, 'Created product image should match payload').toBe(payload.image);
    }
  );

  // ---------------------------------------------------------
  // PUT - Update Product
  // ---------------------------------------------------------
  test(
    'PUT - Update Product',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_009', 'Products API', 'Product CRUD', 'critical'),
    },
    async ({ request, testData }) => {
      const payload = testData.product.update;
      const response = await request.put(buildRoute(Routes.UPDATE_PRODUCT, { id: PRODUCT_ID }), {
        data: payload,
      });

      expect(response.status(), `Expected HTTP 200 when updating product ${PRODUCT_ID}`).toBe(200);

      const updated: Product = await response.json();
      expect(updated.id, 'Updated product ID should match requested ID').toBe(PRODUCT_ID);
      expect(updated.title, 'Updated product title should match payload').toBe(payload.title);
      expect(updated.price, 'Updated product price should match payload').toBe(payload.price);
      expect(updated.description, 'Updated product description should match payload').toBe(
        payload.description
      );
      expect(updated.category, 'Updated product category should match payload').toBe(
        payload.category
      );
      expect(updated.image, 'Updated product image should match payload').toBe(payload.image);
    }
  );

  // ---------------------------------------------------------
  // DELETE - Delete Product
  // ---------------------------------------------------------
  test(
    'DELETE - Delete Product',
    {
      tag: ['@regression'],
      annotation: allureMeta('TC_PROD_010', 'Products API', 'Product CRUD', 'critical'),
    },
    async ({ request }) => {
      const response = await request.delete(buildRoute(Routes.DELETE_PRODUCT, { id: PRODUCT_ID }));

      expect(response.status(), `Expected HTTP 200 when deleting product ${PRODUCT_ID}`).toBe(200);

      const deleted: Product = await response.json();
      expect(deleted.id, 'Deleted product response should return the requested ID').toBe(
        PRODUCT_ID
      );
    }
  );
});
