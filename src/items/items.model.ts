export interface Item {
  id: string;
  name: string;
  price: number;
  descripsion?: string;
  status: 'ON_SALE' | 'SOLD_OUT';
}
