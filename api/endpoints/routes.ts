export const Routes = {
  // Authentication
  AUTH_LOGIN: '/auth/login',

  // Products
  GET_ALL_PRODUCTS: '/products',
  GET_PRODUCT_BY_ID: '/products/{id}',
  GET_PRODUCTS_WITH_LIMIT: '/products?limit={limit}',
  GET_PRODUCTS_SORTED: '/products?sort={order}',
  GET_ALL_CATEGORIES: '/products/categories',
  GET_PRODUCTS_BY_CATEGORY: '/products/category/{category}',
  CREATE_PRODUCT: '/products',
  UPDATE_PRODUCT: '/products/{id}',
  DELETE_PRODUCT: '/products/{id}',

  // Users
  GET_ALL_USERS: '/users',
  GET_USER_BY_ID: '/users/{id}',
  GET_USERS_WITH_LIMIT: '/users?limit={limit}',
  GET_USERS_SORTED: '/users?sort={order}',
  CREATE_USER: '/users',
  UPDATE_USER: '/users/{id}',
  DELETE_USER: '/users/{id}',

  // Carts
  GET_ALL_CARTS: '/carts',
  GET_CART_BY_ID: '/carts/{id}',
  GET_CARTS_BY_DATE_RANGE: '/carts?startdate={startdate}&enddate={enddate}',
  GET_USER_CART: '/carts/user/{userId}',
  GET_CARTS_WITH_LIMIT: '/carts?limit={limit}',
  GET_CARTS_SORTED: '/carts?sort={order}',
  CREATE_CART: '/carts',
  UPDATE_CART: '/carts/{id}',
  DELETE_CART: '/carts/{id}',
} as const;

type ExtractRouteParams<T extends string> = T extends `${string}{${infer Param}}${infer Rest}`
  ? Param | ExtractRouteParams<Rest>
  : never;

type RouteParams<T extends string> = Record<ExtractRouteParams<T>, string | number>;

/**
 * Replaces `{placeholder}` tokens in a route template with URL-encoded values.
 * Enforces required parameters at compile time and throws if any `{...}` remains at runtime.
 */
export function buildRoute<T extends string>(route: T, params: RouteParams<T>): string {
  const resolved = Object.entries(params).reduce<string>(
    (current, [key, value]) => current.replace(`{${key}}`, encodeURIComponent(String(value))),
    route
  );

  const unresolved = resolved.match(/\{[^}]+\}/g);
  if (unresolved) {
    throw new Error(`Unresolved route placeholder(s) ${unresolved.join(', ')} in "${route}"`);
  }

  return resolved;
}
