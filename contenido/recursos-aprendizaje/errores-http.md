# HTTP: entiende los errores 400, 401, 403, 404, 429 y 500

**Nivel:** Principiante · **Tecnología:** APIs, Postman, n8n

## El código es una pista

| Código | Qué suele indicar | Primera comprobación |
|---|---|---|
| 400 | Solicitud inválida | Verificar JSON, campos obligatorios y tipos. |
| 401 | Falta autenticación válida | Comprobar credencial, vencimiento y cabecera. |
| 403 | Acceso rechazado | Verificar permisos; no desactivar seguridad. |
| 404 | Recurso o ruta no encontrada | Comparar dirección y método. |
| 429 | Demasiadas solicitudes | Revisar cuota y esperar según indicación del servicio. |
| 500 | Error interno del servidor | Consultar logs y ejecución del servidor. |

El código no confirma por sí mismo la causa. Lee el cuerpo de respuesta y las evidencias antes de modificar parámetros.



<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-capas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" alt="Sigue la evidencia desde Postman hasta PostgreSQL." loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-capas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Sigue la evidencia desde Postman hasta PostgreSQL.</figcaption></figure>



## Caso real del curso

En la práctica Biblioteca, una petición al webhook falló antes de llegar a la consulta. Se comprobó método POST y URL de producción con workflow publicado. Luego la consulta funcionó. Consulta las evidencias en el [apunte de prompting](#/c/construccion-agentes-ia-automatizacion/prompting-estructurado).

```ejercicio
En una copia de tu webhook de prueba, envía una ruta equivocada y después la correcta. Compara el código y el cuerpo. No publiques rutas abiertas a Internet.
```

[Consola de Postman](https://learning.postman.com/docs/use/send-requests/response-data/troubleshooting-api-requests/) · [Límites de Groq](https://console.groq.com/docs/rate-limits).

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*
