-- Remove the 1-promo-per-day limit for free consumers. There is no
-- purchase flow yet that lets a consumer actually become plan_consumidor
-- = 'premium', so the gate was blocking every user permanently with no
-- way out. Re-add this once a real consumer premium upgrade exists.
CREATE OR REPLACE FUNCTION activar_promo(p_promo_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_promo record;
  v_codigo text;
  v_ahorro numeric;
  v_expira timestamptz;
  v_activacion_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Necesitas iniciar sesión');
  END IF;

  -- Promo vigente de un negocio activo
  SELECT p.*, n.activo AS negocio_activo
  INTO v_promo
  FROM promociones p
  JOIN negocios n ON n.id = p.negocio_id
  WHERE p.id = p_promo_id;

  IF NOT FOUND OR NOT v_promo.activa OR NOT v_promo.negocio_activo THEN
    RETURN jsonb_build_object('success', false, 'error', 'Esta promoción no está disponible');
  END IF;

  IF v_promo.fecha_fin IS NOT NULL AND v_promo.fecha_fin < CURRENT_DATE THEN
    RETURN jsonb_build_object('success', false, 'error', 'Esta promoción ya venció');
  END IF;

  -- Cálculo de ahorro EN EL SERVIDOR según el tipo de promo (PRD v1.7):
  --   2x1 / beneficio_fijo / clase → precio_referencia
  --   porcentaje                   → precio_referencia × (porcentaje / 100)
  --   servicio                     → precio_referencia − precio_con_descuento
  v_ahorro := CASE v_promo.tipo
    WHEN 'porcentaje' THEN round(v_promo.precio_referencia * coalesce(v_promo.porcentaje, 0) / 100.0, 2)
    WHEN 'servicio'   THEN greatest(v_promo.precio_referencia - coalesce(v_promo.precio_con_descuento, v_promo.precio_referencia), 0)
    ELSE v_promo.precio_referencia
  END;

  v_codigo := generate_unique_code(v_promo.negocio_id);
  v_expira := now() + interval '24 hours';

  INSERT INTO activaciones (user_id, negocio_id, promo_id, codigo_validacion,
                            timestamp_expiracion, estado, ahorro_calculado)
  VALUES (v_user_id, v_promo.negocio_id, p_promo_id, v_codigo, v_expira, 'activa', v_ahorro)
  RETURNING id INTO v_activacion_id;

  RETURN jsonb_build_object(
    'success', true,
    'activacion_id', v_activacion_id,
    'codigo', v_codigo,
    'expira_en', v_expira,
    'ahorro_calculado', v_ahorro
  );
END;
$$;
