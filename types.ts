export interface Product {
  id: string;
  name: string;
  category: 'Fertilizer' | 'Medicine' | 'Seeds' | 'Equipment';
  price: number;
  description: string;
  image: string;
  inStock: boolean;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface User {
  name: string;
  mobile: string;
  address: string;
  isLoggedIn: boolean;
}

export interface Order {
  id: string;
  items: CartItem[];
  total: number;
  date: string;
  status: 'Pending' | 'Delivered' | 'Cancelled';
}

export enum ViewState {
  HOME = 'HOME',
  CART = 'CART',
  PROFILE = 'PROFILE',
  AUTH = 'AUTH',
  ORDERS = 'ORDERS',
}