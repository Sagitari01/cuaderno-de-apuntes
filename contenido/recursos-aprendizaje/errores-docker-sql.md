# Docker y PostgreSQL: localiza el origen de una falla

**Nivel:** Principiante · **Tecnología:** Docker, Docker Compose, PostgreSQL, n8n

## No borres contenedores para probar suerte

Desde la carpeta del proyecto, estos comandos sirven para observar el estado:

```bash
docker compose ps
docker compose logs --tail 30 postgres
docker compose config --quiet
```

El nombre postgres debe coincidir con el servicio de tu archivo Compose. Los logs pueden contener información sensible.

| Síntoma | Qué revisar |
|---|---|
| Contenedor detenido | Logs del servicio y configuración. |
| Puerto ocupado | Puerto publicado en el equipo y aplicación que lo utiliza. |
| Conexión rechazada | Servicio, red, nombre DNS y puerto interno. |
| Tabla no existe | Base de datos y esquema donde se ejecuta la consulta. |
| Datos desaparecidos | Volumen utilizado y existencia de respaldo; no ejecutar down -v. |



<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-recuperacion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" alt="Ejemplo de diagnóstico y recuperación de una automatización." loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-recuperacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Ejemplo de diagnóstico y recuperación de una automatización.</figcaption></figure>



**Ejemplo de diagnóstico:** supón que una automatización consulta una tabla de inventario y falla porque la tabla no existe. Exporta el workflow antes de cambiarlo, reproduce el error en un entorno de práctica, revisa el mensaje de PostgreSQL, corrige la tabla y comprueba la respuesta. El JSON del workflow no reemplaza el respaldo integral de la base ni de las credenciales.

[Ampliar diagnóstico y recuperación](#/c/construccion-agentes-ia-automatizacion/n8n-logs-recuperacion) · [Redes de Compose](https://docs.docker.com/compose/how-tos/networking/) · [Validación de Compose](https://docs.docker.com/reference/cli/docker/compose/config/).

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*
