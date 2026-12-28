export type PaymentState = 'paid' | 'unpaid' | 'cod' | 'refunded';
export type TtnState = 'created' | 'transit' | 'branch' | 'received' | 'refused';

export type Product = {
  id: string;
  name: string;
  code: string;
  price: number;
  /** Address in public/. Without it the «no photo» picture is shown. */
  photo?: string;
};

export type OrderItem = Product & { count: number };

/** Moment in the form YYYY-MM-DDTHH:mm. */
export type Moment = string;

export type Buyer = {
  name: string;
  phone: string;
  email: string;
  /** All orders of the buyer and their sum. */
  orders: number;
  total: number;
};

export type Delivery = {
  method: string;
  city: string;
  /** Short place for the list: «Відділення №3». */
  point: string;
  address: string;
  /** Caption of the address field: «Відділення» or «Адреса». */
  addressLabel: string;
};

export type Ttn = { number: string; state: TtnState };

export type Payment = {
  state: PaymentState;
  /** Short name for the list. */
  method: string;
  /** Name on the order page when it differs. */
  fullMethod?: string;
  paidAt?: Moment;
};

export type Parcel = { weight: string; places: string; size: string; value: number };

export type ManagerComment = { id: string; author: string; text: string; at: Moment };
export type HistoryEvent = { id: string; title: string; at: Moment; author?: string };

export type Order = {
  id: string;
  createdAt: Moment;
  buyer: Buyer;
  delivery: Delivery;
  ttn?: Ttn;
  payment: Payment;
  /** Code of the order status. */
  status: string;
  items: OrderItem[];
  total: number;
  parcel: Parcel;
  buyerComment?: string;
  comments: ManagerComment[];
  history: HistoryEvent[];
  source: string;
  device: string;
};
