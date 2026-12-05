# Postman: mira lo que realmente enviaste

**Nivel:** Principiante · **Tecnología:** Postman, APIs

## El problema

Una petición HTTP falla y no sabes si el problema está en el cuerpo, los encabezados, el método o la URL.

1. Abre **Console** en el pie de Postman. En la aplicación de escritorio puedes abrirla con Ctrl + Alt + C (Windows) o Cmd + Option + C (Mac).
2. Envía una petición de práctica a tu webhook local.
3. Abre el registro y compara método, dirección, encabezados y cuerpo.
4. Lee la respuesta antes de modificar el flujo.



<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-capas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" alt="Capas donde buscar evidencia del error." loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-capas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Capas donde buscar evidencia del error.</figcaption></figure>



Si obtienes 404, comprueba primero la ruta y el método. No compartas una consola que contenga cabeceras de autenticación, cookies o claves.

[Documentación de la consola de Postman](https://learning.postman.com/docs/use/send-requests/response-data/troubleshooting-api-requests/) · [Apunte de webhooks](#/c/construccion-agentes-ia-automatizacion/n8n-api-webhook).

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*
