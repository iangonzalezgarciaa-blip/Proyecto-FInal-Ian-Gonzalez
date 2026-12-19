UPDATE services
SET status = 'draft', updated_at = now()
WHERE provider_id IS NULL
  AND slug IN (
    'desarrollo-y-mejoras-web',
    'redaccion-y-contenido',
    'diseno-grafico',
    'documentos-y-planillas',
    'edicion-audiovisual',
    'automatizacion-y-chatbots'
  );