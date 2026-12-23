export interface ProductPayload {
  title: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

export interface Product extends ProductPayload {
  id: number;
  rating?: {
    rate: number;
    count: number;
  };
}

export interface UserPayload {
  email: string;
  username: string;
  password: string;
  name: {
    firstname: string;
    lastname: string;
  };
  address: {
    city: string;
    street: string;
    number: number;
    zipcode: string;
    geolocation: {
      lat: string;
      long: string;
    };
  };
  phone: string;
}

export interface User extends UserPayload {
  id: number;
}

export interface CartProduct {
  productId: number;
  quantity: number;
}

export interface CartPayload {
  userId: number;
  date: string;
  products: CartProduct[];
}

export interface Cart extends CartPayload {
  id: number;
}

export interface ApiTestData {
  invalidLogin: {
    username: string;
    password: string;
  };
  category: string;
  sortOrders: {
    asc: string;
    desc: string;
  };
  product: {
    create: ProductPayload;
    update: ProductPayload;
  };
  user: {
    create: UserPayload;
    update: UserPayload;
  };
  cart: {
    create: Omit<CartPayload, 'userId'>;
    update: Omit<CartPayload, 'userId'>;
  };
  negative: {
    nonExistentId: number;
    invalidId: string;
    zeroLimit: number;
    negativeLimit: number;
    invalidSort: string;
    unknownCategory: string;
    emptyDateRange: {
      startDate: string;
      endDate: string;
    };
    malformedJson: string;
  };
}
