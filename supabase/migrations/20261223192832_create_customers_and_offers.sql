/*
# TEDKOM CRM — Müşteriler ve Teklifler tabloları (tek kiracı, giriş yok)

1. Yeni Tablolar
- `customers` (müşteriler)
  - `id` (uuid, birincil anahtar)
  - `name` (text, zorunlu) — firma/müşteri adı
  - `contact_person` (text) — yetkili kişi
  - `email` (text) — e-posta
  - `phone` (text) — telefon
  - `company` (text) — firma/unvan
  - `notes` (text) — notlar
  - `status` (text, varsayılan 'active') — active / passive / potential
  - `created_at` (timestamptz, varsayılan şimdi)
- `offers` (teklifler)
  - `id` (uuid, birincil anahtar)
  - `customer_id` (uuid, customers tablosuna foreign key, silinince teklifler de silinir)
  - `title` (text, zorunlu) — teklif başlığı
  - `amount` (numeric, varsayılan 0) — tutar
  - `status` (text, varsayılan 'draft') — draft / sent / accepted / rejected
  - `notes` (text) — notlar
  - `created_at` (timestamptz, varsayılan şimdi)
  - `updated_at` (timestamptz, güncellenince otomatik değişir)

2. Güvenlik
- Her iki tabloda RLS (satır seviyesi güvenlik) açılır.
- Giriş ekranı olmadığı için politikalar `anon, authenticated` rollerini hedefler.
- Her fiil (SELECT/INSERT/UPDATE/DELETE) için ayrı politika tanımlanır, `FOR ALL` kullanılmaz.
- Veri bilinçli olarak paylaşılan (tek kiracı) olduğundan USING (true) kabul edilebilir.
- GRANT ile yalnızca uygulamanın kullandığı yetkiler verilir; servis rolü bu tabloları okumaz/yazmaz.

3. Notlar
- Tekliflerin tutarları `numeric(14,2)` olarak saklanır.
- `updated_at` tetikleyici ile otomatik güncellenir.
- Silme işlemi müşteri silinirse bağlı teklifleri de kaldırır (ON DELETE CASCADE).
- Yeniden çalıştırılabilir (idempotent): IF NOT EXISTS ve DROP POLICY IF EXISTS kullanılır.
*/

CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact_person text,
  email text,
  phone text,
  company text,
  notes text,
  status text NOT NULL DEFAULT 'active',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  title text NOT NULL,
  amount numeric(14,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'draft',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_offers_customer_id ON offers(customer_id);
CREATE INDEX IF NOT EXISTS idx_customers_status ON customers(status);

ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON customers TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON offers TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_customers" ON customers;
CREATE POLICY "anon_select_customers" ON customers FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_customers" ON customers;
CREATE POLICY "anon_insert_customers" ON customers FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_customers" ON customers;
CREATE POLICY "anon_update_customers" ON customers FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_customers" ON customers;
CREATE POLICY "anon_delete_customers" ON customers FOR DELETE
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_select_offers" ON offers;
CREATE POLICY "anon_select_offers" ON offers FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_offers" ON offers;
CREATE POLICY "anon_insert_offers" ON offers FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_offers" ON offers;
CREATE POLICY "anon_update_offers" ON offers FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_offers" ON offers;
CREATE POLICY "anon_delete_offers" ON offers FOR DELETE
TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_offers_updated_at ON offers;
CREATE TRIGGER trg_offers_updated_at
BEFORE UPDATE ON offers
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
