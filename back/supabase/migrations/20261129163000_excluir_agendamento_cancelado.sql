
CREATE OR REPLACE FUNCTION public.excluir_agendamento_cancelado(
  p_agendamento_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_status text;
  v_agendamento_id uuid;
BEGIN
  SELECT status::text
    INTO v_status
    FROM public.agendamento
   WHERE id = p_agendamento_id
   FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION USING
      ERRCODE = 'P0002',
      MESSAGE = 'AGENDAMENTO_NAO_ENCONTRADO';
  END IF;

  IF LOWER(COALESCE(v_status, '')) <> 'cancelado' THEN
    RAISE EXCEPTION USING
      ERRCODE = 'P0001',
      MESSAGE = 'AGENDAMENTO_NAO_CANCELADO';
  END IF;

  DELETE FROM public.agendamento_servicos
   WHERE agendamento_id = p_agendamento_id;

  DELETE FROM public.agendamento
   WHERE id = p_agendamento_id
   RETURNING id INTO v_agendamento_id;

  IF v_agendamento_id IS NULL THEN
    RAISE EXCEPTION USING
      ERRCODE = 'P0002',
      MESSAGE = 'AGENDAMENTO_NAO_ENCONTRADO';
  END IF;

  RETURN v_agendamento_id;
END;
$$;

REVOKE ALL ON FUNCTION public.excluir_agendamento_cancelado(uuid)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.excluir_agendamento_cancelado(uuid)
TO service_role;

GRANT DELETE ON TABLE public.agendamento_servicos
TO service_role;

GRANT DELETE ON TABLE public.agendamento
TO service_role;

NOTIFY pgrst, 'reload schema';
