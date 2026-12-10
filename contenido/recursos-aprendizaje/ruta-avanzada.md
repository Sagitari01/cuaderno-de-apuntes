# Ruta avanzada: agentes, seguridad y mantenimiento

**Nivel:** Avanzado · **Tecnología:** n8n, Docker, PostgreSQL, IA

## Antes de comenzar
Requiere dominar flujos, SQL básico, credenciales y validación. Tiempo estimado de práctica: 6 a 10 horas; puede requerir alojamiento o cuotas de API.

| Paso | Estudio | Resultado |
|---|---|---|
| 1 | [Docker y redes](#/c/construccion-agentes-ia-automatizacion/docker-compose-avanzado) | Explicar servicios, puertos y volúmenes. |
| 2 | [Webhooks firmados](#/c/construccion-agentes-ia-automatizacion/n8n-webhooks-postgresql) | Verificar el origen de mensajes. |
| 3 | [Diagnóstico y recuperación](#/c/construccion-agentes-ia-automatizacion/n8n-logs-recuperacion) | Recuperar una copia y verificar resultados. |
| 4 | [Prompting estructurado](#/c/construccion-agentes-ia-automatizacion/prompting-estructurado) | Separar decisión y validación. |

## Continuación: agentes con herramientas y RAG
RAG significa recuperar información relevante de una fuente antes de generar una respuesta. Una base vectorial puede ayudar a buscar por similitud, pero no garantiza exactitud. Un agente debe usar permisos mínimos y solicitar aprobación para acciones sensibles. El Apunte 28 y el Apunte 29 ya contienen los laboratorios de herramientas, memoria y RAG con evidencias históricas de clase. La reproducción limpia de la versión revisada y el despliegue productivo seguro requieren pruebas adicionales; no se declaran validados aquí.

**Proyecto sugerido:** asistente de biblioteca de solo lectura con logs, datos ficticios y recuperación documentada.


## Evidencias de autonomía

| Riesgo | Decisión de diseño | Evidencia que debes conservar |
|---|---|---|
| Petición sin autorización | Rechazar antes de actuar | Resultado de una solicitud ficticia inválida. |
| Caída del servicio | Revisar logs y respaldos | Registro de diagnóstico y plan de recuperación. |
| IA interpreta mal | Validar fuera del modelo | Entrada ambigua y respuesta esperada. |

No necesitas un túnel público ni permisos de escritura para estudiar esta ruta. Comienza con servicios locales y datos inventados. Distingue siempre una ilustración conceptual de una prueba real.

[Volver a intermedio](#/recursos/ruta-intermedia) · [Revisar formato y significado](#/recursos/groq-formato-validacion)

![Mapa de las tres etapas de aprendizaje](contenido/recursos-aprendizaje/imagenes/mapa-rutas.svg)

## Fuentes y alcance



*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*


### Practica con la biblioteca

Si ya puedes publicar un webhook, consultar datos de prueba y leer una ejecución, continúa con el [Apunte 28: herramientas y memoria](#/c/construccion-agentes-ia-automatizacion/n8n-agente-biblioteca). Comprueba la disponibilidad de un mismo título en dos turnos y que una sesión nueva no reutilice el anterior. Después realiza el [Apunte 29: RAG y derivación humana](#/c/construccion-agentes-ia-automatizacion/n8n-rag-biblioteca), donde se agrega conocimiento documental. Verifica una paráfrasis, una respuesta con fuente y un ticket que se reutiliza al repetir la solicitud. Si todavía no tienes el entorno, utiliza los prerrequisitos de la sección 3 del Apunte 29.
