export interface Design {
  id: string;
  title: string;
  description: string;
  niche: string;
  price_cents: number;
  image_url: string;
  tags: string[];
  file_name: string;
  created_at: string;
}

export interface Order {
  id: string;
  buyer_name: string;
  buyer_email: string;
  total_cents: number;
  status: string;
  payment_ref: string;
  created_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  design_id: string | null;
  title: string;
  price_cents: number;
  image_url: string;
  file_name: string;
}

export interface CartLine {
  design: Design;
  qty: number;
}
