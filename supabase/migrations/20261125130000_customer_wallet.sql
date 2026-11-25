-- Customer wallet ledger for the canonical Supabase backend.
-- No public/anon/authenticated grants: all access goes through the Edge API.

CREATE TABLE IF NOT EXISTS public.customer_wallets (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  balance numeric(12,2) NOT NULL DEFAULT 0 CHECK (balance >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.customer_wallet_transactions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  type text NOT NULL CHECK (type IN ('credit', 'debit', 'refund')),
  description text,
  order_id bigint,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS customer_wallet_transactions_user_id_idx
  ON public.customer_wallet_transactions (user_id, id DESC);

ALTER TABLE public.customer_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_wallet_transactions ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.customer_wallets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.customer_wallet_transactions FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE ON public.customer_wallets TO service_role;
GRANT SELECT, INSERT ON public.customer_wallet_transactions TO service_role;

CREATE OR REPLACE FUNCTION public.adjust_customer_wallet(
  p_user_id uuid,
  p_amount numeric,
  p_type text,
  p_description text DEFAULT NULL,
  p_order_id bigint DEFAULT NULL
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_balance numeric(12,2);
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 OR p_type NOT IN ('credit', 'debit', 'refund') THEN
    RAISE EXCEPTION 'Invalid wallet adjustment';
  END IF;

  INSERT INTO public.customer_wallets (user_id, balance)
  VALUES (p_user_id, 0)
  ON CONFLICT (user_id) DO NOTHING;

  IF p_type = 'debit' THEN
    UPDATE public.customer_wallets
       SET balance = balance - p_amount, updated_at = now()
     WHERE user_id = p_user_id AND balance >= p_amount
     RETURNING balance INTO v_balance;
    IF v_balance IS NULL THEN
      RAISE EXCEPTION 'Insufficient wallet balance';
    END IF;
  ELSE
    UPDATE public.customer_wallets
       SET balance = balance + p_amount, updated_at = now()
     WHERE user_id = p_user_id
     RETURNING balance INTO v_balance;
  END IF;

  INSERT INTO public.customer_wallet_transactions (user_id, amount, type, description, order_id)
  VALUES (p_user_id, p_amount, p_type, p_description, p_order_id);

  RETURN v_balance;
END;
$$;

REVOKE ALL ON FUNCTION public.adjust_customer_wallet(uuid, numeric, text, text, bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.adjust_customer_wallet(uuid, numeric, text, text, bigint) TO service_role;
