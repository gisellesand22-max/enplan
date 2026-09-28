alter table public.suscripciones
  add column if not exists motivo_cancelacion text,
  add column if not exists comentario_cancelacion text;

comment on column public.suscripciones.motivo_cancelacion is 'too_expensive | missing_features | low_quality | too_complex | switched_service | unused | customer_service | other';
comment on column public.suscripciones.comentario_cancelacion is 'Comentario libre del negocio al cancelar, opcional';
