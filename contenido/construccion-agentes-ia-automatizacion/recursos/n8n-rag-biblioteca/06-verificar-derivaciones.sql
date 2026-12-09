SELECT * FROM public.derivaciones_rag ORDER BY id;

SELECT solicitud_id, COUNT(*) AS cantidad
FROM public.derivaciones_rag
GROUP BY solicitud_id
HAVING COUNT(*) > 1;
