# Diccionario de automatización e IA desde cero

**Nivel:** Principiante · **Tecnología:** Make, n8n, IA, APIs, PostgreSQL, Docker, Git

## Datos y automatización

| Concepto | En palabras sencillas |
|---|---|
| Workflow / escenario | Pasos conectados que realizan una tarea. |
| Trigger | Evento que inicia el flujo. |
| Nodo / módulo | Paso individual que recibe y procesa datos. |
| Filtro / IF | Condición que decide qué ruta seguir. |
| JSON | Forma estructurada de representar datos mediante claves y valores. |
| Webhook | Dirección que recibe una notificación o solicitud. |
| API | Interfaz que permite que dos programas se comuniquen. |
| SQL | Lenguaje para consultar o modificar datos relacionales. |

## Inteligencia artificial

| Concepto | Ejemplo |
|---|---|
| Prompt | Instrucción que le das al modelo. |
| Zero-shot | Pedir una clasificación sin ejemplos resueltos. |
| Few-shot | Incluir varios ejemplos resueltos. |
| Token | Unidad de texto procesada por el modelo; no equivale siempre a una palabra. |
| Salida estructurada | Respuesta con campos y tipos esperados. |
| Agente | Sistema que puede seleccionar acciones o herramientas según sus instrucciones y permisos. |



<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/diagrama-comparacion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" alt="Ambas cadenas reciben el mismo mensaje; una incluye ejemplos resueltos." loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/prompting-estructurado/diagrama-comparacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Ambas cadenas reciben el mismo mensaje; una incluye ejemplos resueltos.</figcaption></figure>



## Infraestructura

| Concepto | Ejemplo |
|---|---|
| Imagen Docker | Paquete a partir del cual se crean contenedores. |
| Contenedor | Instancia ejecutable de una imagen. |
| Volumen | Almacenamiento independiente del ciclo de vida del contenedor. |
| Docker Compose | Configuración de varios servicios de una aplicación. |
| Commit | Registro de cambios en Git. |
| API Key | Secreto para autenticar solicitudes de una aplicación. |

```quiz
? Si una IA devuelve JSON válido, ¿significa que su interpretación es correcta?
- Sí, siempre.
+ No, todavía hay que validar el significado y las reglas.
> El formato y el significado son criterios distintos.
? ¿Qué preserva datos cuando se recrea un contenedor?
- El nombre del contenedor por sí solo.
+ Un volumen configurado correctamente.
> El volumen persiste fuera del sistema de archivos efímero del contenedor.
```

[Repasa prompting](#/c/construccion-agentes-ia-automatizacion/prompting-estructurado) · [Docker Compose](#/c/construccion-agentes-ia-automatizacion/docker-compose-avanzado) · [Expresiones de n8n](#/c/construccion-agentes-ia-automatizacion/extra-diccionario-expresiones-n8n).

---

*Cuaderno de Apuntes · Más allá de la clase · 04-12-2026. Ejercicios propuestos con datos ficticios; no implican una ejecución de laboratorio nueva.*
