-- Migration: Seed Bhanu rider account with password Bhanu@8889 and ensure password_hash column exists
ALTER TABLE IF EXISTS public.delivery_partners
  ADD COLUMN IF NOT EXISTS password_hash TEXT;

-- Update or insert Bhanu Pratap Jonwar as delivery partner
INSERT INTO public.delivery_partners (
  name,
  phone,
  email,
  password_hash,
  vehicle_type,
  vehicle_number,
  city,
  service_pincode,
  status,
  is_online,
  kyc_status,
  onboarding_step,
  wallet_balance,
  total_earned,
  completed_orders_count,
  rating
)
VALUES (
  'Bhanu Pratap Jonwar',
  '6263266817',
  'bhanupratapjonwar@gmail.com',
  '$2b$10$m2UehzbGEYrFrJAPp5mN1eeSj83Kx42xureSgVwyUGfG54FmNE0zq',
  'EV Two Wheeler',
  'MP 06 AB 1234',
  'Morena',
  '476001',
  'active',
  true,
  'approved',
  4,
  500,
  12500,
  128,
  4.95
)
ON CONFLICT (phone) DO UPDATE
SET email = EXCLUDED.email,
    password_hash = EXCLUDED.password_hash,
    name = EXCLUDED.name,
    status = 'active',
    kyc_status = 'approved',
    is_online = true;
