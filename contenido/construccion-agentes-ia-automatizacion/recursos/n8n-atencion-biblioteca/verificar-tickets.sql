-- Solo lectura. Los resultados dependen de las solicitudes ejecutadas.
SELECT ticket_id, solicitud_id, socio_id, categoria, prioridad, cola, estado, motivo FROM biblioteca_atencion.tickets ORDER BY ticket_id;
SELECT COUNT(*) AS total_tickets, COUNT(DISTINCT solicitud_id) AS solicitudes_unicas FROM biblioteca_atencion.tickets;
SELECT solicitud_id, COUNT(*) FROM biblioteca_atencion.tickets GROUP BY solicitud_id HAVING COUNT(*) > 1;
SELECT estado, COUNT(*) FROM biblioteca_atencion.tickets GROUP BY estado ORDER BY estado;
SELECT solicitud_id, estado, borrador IS NULL AS sin_borrador FROM biblioteca_atencion.tickets ORDER BY solicitud_id;
