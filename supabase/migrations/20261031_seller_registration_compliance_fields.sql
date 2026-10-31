ALTER TABLE public.sellers
  ADD COLUMN IF NOT EXISTS business_entity_type TEXT NOT NULL DEFAULT 'sole_proprietorship',
  ADD COLUMN IF NOT EXISTS business_legal_name TEXT,
  ADD COLUMN IF NOT EXISTS drug_license_number TEXT,
  ADD COLUMN IF NOT EXISTS local_license_number TEXT;
