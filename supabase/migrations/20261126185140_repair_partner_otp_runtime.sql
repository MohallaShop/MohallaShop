-- Restore OTP RPCs omitted from the hosted schema; keep challenges server-only.
BEGIN;
ALTER TABLE public.rider_otps ALTER COLUMN phone TYPE text;
ALTER TABLE public.seller_otps ALTER COLUMN mobile TYPE text;
ALTER TABLE public.rider_otps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seller_otps ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rider_otps, public.seller_otps FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rider_otps, public.seller_otps TO service_role;

CREATE OR REPLACE FUNCTION public.issue_partner_otp(p_kind text,p_identifier text,p_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $issue$
DECLARE t text; c text; n integer;
BEGIN
  IF p_kind NOT IN ('seller','rider') OR p_hash !~ '^[a-f0-9]{64}$' OR length(p_identifier)>254 THEN RAISE EXCEPTION 'Invalid OTP request'; END IF;
  t := CASE p_kind WHEN 'seller' THEN 'seller_otps' ELSE 'rider_otps' END;
  c := CASE p_kind WHEN 'seller' THEN 'mobile' ELSE 'phone' END;
  EXECUTE format('INSERT INTO public.%I(%I,otp,expires_at,attempts,locked_until,last_requested_at) VALUES($1,$2,$3,0,0,now()) ON CONFLICT(%I) DO UPDATE SET otp=EXCLUDED.otp,expires_at=EXCLUDED.expires_at,attempts=0,locked_until=0,last_requested_at=now() WHERE coalesce(%I.locked_until,0)<$4 AND (%I.last_requested_at IS NULL OR %I.last_requested_at < now()-interval ''60 seconds'')',t,c,c,t,t,t)
    USING p_identifier,p_hash,(extract(epoch from now())*1000)::bigint+600000,(extract(epoch from now())*1000)::bigint;
  GET DIAGNOSTICS n = ROW_COUNT;
  RETURN n=1;
END;
$issue$;
CREATE OR REPLACE FUNCTION public.consume_partner_otp(p_kind text,p_identifier text,p_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $consume$
DECLARE t text; c text; r record; v_now bigint:=(extract(epoch from now())*1000)::bigint;
BEGIN
  IF p_kind NOT IN ('seller','rider') OR p_hash !~ '^[a-f0-9]{64}$' THEN RETURN false; END IF;
  t := CASE p_kind WHEN 'seller' THEN 'seller_otps' ELSE 'rider_otps' END;
  c := CASE p_kind WHEN 'seller' THEN 'mobile' ELSE 'phone' END;
  EXECUTE format('SELECT otp,expires_at,attempts,locked_until FROM public.%I WHERE %I=$1 FOR UPDATE',t,c) INTO r USING p_identifier;
  IF r.otp IS NULL OR r.expires_at < v_now OR coalesce(r.locked_until,0)>v_now OR coalesce(r.attempts,0)>=3 THEN RETURN false; END IF;
  IF r.otp IS DISTINCT FROM p_hash THEN
    EXECUTE format('UPDATE public.%I SET attempts=coalesce(attempts,0)+1,locked_until=CASE WHEN coalesce(attempts,0)+1>=3 THEN $2+900000 ELSE 0 END WHERE %I=$1',t,c) USING p_identifier,v_now;
    RETURN false;
  END IF;
  EXECUTE format('DELETE FROM public.%I WHERE %I=$1',t,c) USING p_identifier;
  RETURN true;
END;
$consume$;
REVOKE ALL ON FUNCTION public.issue_partner_otp(text,text,text),public.consume_partner_otp(text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.issue_partner_otp(text,text,text),public.consume_partner_otp(text,text,text) TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
