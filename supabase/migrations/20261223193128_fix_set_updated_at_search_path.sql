/*
# search_path güvenlik düzeltmesi

1. Değişiklikler
- `set_updated_at` fonksiyonu, sabit `search_path` ile yeniden oluşturulur (güvenlik uyarısını giderir).

2. Güvenlik
- Fonksiyon davranışı değişmez; yalnızca şema arama yolu sabitlenir.
*/

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
