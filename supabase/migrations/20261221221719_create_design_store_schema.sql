/*
# Create PNG design store schema

1. New Tables
- `designs`: PNG design products for sale.
  - `id` (uuid, primary key), `title`, `description`, `niche`,
    `price_cents`, `image_url`, `tags` (text[]), `file_name`, `created_at`
- `orders`: a completed checkout.
  - `id`, `buyer_name`, `buyer_email`, `total_cents`, `status` (default 'paid'),
    `payment_ref`, `created_at`
- `order_items`: designs included in an order (snapshot of title/price/image).
  - `id`, `order_id` (FK to orders, cascade), `design_id` (FK to designs),
    `title`, `price_cents`, `image_url`, `file_name`

2. Security
- RLS enabled on all three tables.
- No sign-in in this store: all policies target `anon, authenticated`.
- Designs: public read; write access open for the simple admin view
  (intentionally shared single-tenant data).
- Orders / order_items: public read (downloads looked up by email client-side)
  and insert for checkout.

3. Notes
- No user_id columns: single-tenant, no-auth store.
- Watermarks are applied client-side and never removed.
*/

CREATE TABLE IF NOT EXISTS designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  niche text NOT NULL,
  price_cents integer NOT NULL,
  image_url text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  file_name text NOT NULL DEFAULT 'design.png',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_name text NOT NULL,
  buyer_email text NOT NULL,
  total_cents integer NOT NULL,
  status text NOT NULL DEFAULT 'paid',
  payment_ref text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  design_id uuid REFERENCES designs(id) ON DELETE SET NULL,
  title text NOT NULL,
  price_cents integer NOT NULL,
  image_url text NOT NULL,
  file_name text NOT NULL DEFAULT 'design.png'
);

CREATE INDEX IF NOT EXISTS idx_designs_niche ON designs(niche);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON orders(buyer_email);

ALTER TABLE designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "designs_select" ON designs;
CREATE POLICY "designs_select" ON designs FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "designs_insert" ON designs;
CREATE POLICY "designs_insert" ON designs FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "designs_update" ON designs;
CREATE POLICY "designs_update" ON designs FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "designs_delete" ON designs;
CREATE POLICY "designs_delete" ON designs FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "orders_select" ON orders;
CREATE POLICY "orders_select" ON orders FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "orders_insert" ON orders;
CREATE POLICY "orders_insert" ON orders FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "order_items_select" ON order_items;
CREATE POLICY "order_items_select" ON order_items FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "order_items_insert" ON order_items;
CREATE POLICY "order_items_insert" ON order_items
TO anon, authenticated WITH CHECK (true);

GRANT SELECT ON designs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON designs TO anon, authenticated;
GRANT SELECT, INSERT ON orders TO anon, authenticated;
GRANT SELECT, INSERT ON order_items TO anon, authenticated;