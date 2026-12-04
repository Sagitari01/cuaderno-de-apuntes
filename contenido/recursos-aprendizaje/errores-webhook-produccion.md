# Diagnóstico: webhooks, producción y credenciales

**Nivel:** Principiante · **Tecnología:** n8n, Webhooks, APIs

## Antes de cambiar el flujo

| Síntoma | Qué comprobar |
|---|---|
| Webhook no recibe eventos | Método, URL exacta, alcance de red, escucha de prueba o publicación. |
| Funciona en prueba, no en producción | Versión publicada, URL de producción, datos reales frente a datos fijados. |
| Credencial vencida | Fecha de expiración, permisos y cuenta que autorizó la conexión. |



<figure class="lamina-apunte"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/04-postman-disponible.webp" alt="Respuesta HTTP correcta obtenida en el laboratorio de Biblioteca" loading="lazy" style="width:100%;height:auto"><figcaption>Respuesta HTTP correcta obtenida en el laboratorio de Biblioteca · Imagen reutilizada del Cuaderno de Apuntes.</figcaption><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/04-postman-disponible.webp">Ampliar imagen</a></figure>



## Ejemplo

En n8n, Test URL requiere escuchar el evento de prueba; Production URL requiere el workflow publicado o activo según versión. Usa el método configurado. No confundas un error HTTP de la ruta con una respuesta de IA.

Cuando una credencial expire, renueva mediante el mecanismo oficial y revisa el alcance. Nunca publiques secretos para solucionar un 401.

**Desafío:** escribe una checklist de cuatro verificaciones antes de activar una automatización.

## Fuentes y alcance

- [Documentación o recurso](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)

*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*
