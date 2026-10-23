-- 'otra' — el negocio escribe su propia promoción cuando no encaja en
-- ninguno de los tipos fijos (ej. "Postre gratis con platillo fuerte").
alter table promociones drop constraint promociones_tipo_check;
alter table promociones add constraint promociones_tipo_check
  check (tipo in ('porcentaje', '2x1', 'beneficio_fijo', 'clase', 'servicio', 'tarjeta_sellos', 'otra'));
