-- Authorization roles are assigned only by trusted database operators.
REVOKE UPDATE ON TABLE public.profiles FROM anon, authenticated;
