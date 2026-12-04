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

## Próxima ampliación
RAG significa recuperar información relevante de una fuente antes de generar una respuesta. Una base vectorial puede ayudar a buscar por similitud, pero no garantiza exactitud. Un agente debe usar permisos mínimos y solicitar aprobación para acciones sensibles. La ruta específica de RAG, observabilidad y despliegue seguro queda pendiente de desarrollo; no es un laboratorio validado.

**Proyecto sugerido:** asistente de biblioteca de solo lectura con logs, datos ficticios y recuperación documentada.

## Fuentes y alcance



*Consulta documental: 4 de diciembre de 2026. Los ejercicios son propuestas con datos ficticios, no nuevas ejecuciones comprobadas. No se requiere una captura del participante.*
