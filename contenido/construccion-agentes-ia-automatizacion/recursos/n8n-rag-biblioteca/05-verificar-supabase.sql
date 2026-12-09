SELECT id, metadata, content, extensions.vector_dims(embedding) AS dimensiones
FROM public.biblioteca_documentos ORDER BY id;

-- Estado de la fuente ficticia: antes de ingerir, 0; después, 6 reglas únicas de 768 dimensiones.
SELECT COUNT(*) AS fragmentos,
       COUNT(DISTINCT substring(content FROM '^\[(REG-0[1-6])')) AS reglas_distintas,
       MIN(extensions.vector_dims(embedding)) AS dimension_minima,
       MAX(extensions.vector_dims(embedding)) AS dimension_maxima
FROM public.biblioteca_documentos
WHERE metadata->>'fuente' = 'reglamento_biblioteca'
  AND metadata->>'version' = '1';

-- No debe devolver filas. Detecta incluso dos textos distintos asociados a la misma regla.
SELECT substring(content FROM '^\[(REG-0[1-6])') AS regla, COUNT(*) AS cantidad
FROM public.biblioteca_documentos
WHERE metadata->>'fuente' = 'reglamento_biblioteca'
  AND metadata->>'version' = '1'
GROUP BY 1
HAVING COUNT(*) > 1 OR substring(content FROM '^\[(REG-0[1-6])') IS NULL;
