# De Ollama a n8n: tu primer agente local controlado

**Nivel:** Intermedio · **Tecnología:** IA, Ollama, n8n, Docker, PostgreSQL

## El problema

Un servicio ficticio de atención al usuario desea responder consultas sobre sus horarios y canales de soporte sin inventar información. Vamos a construir una práctica pequeña, con todos los datos incluidos aquí y sin cuentas reales ni proyectos previos.

Un workflow ejecuta pasos definidos; un agente puede solicitar herramientas según una consulta. El sistema que lo ejecuta valida argumentos y permisos.

## Qué necesitas

- Ollama y un modelo local compatible con tu equipo: [instalación](#/recursos/ia-local-instalacion).
- n8n, herramienta visual para crear automatizaciones: [instalación oficial](https://docs.n8n.io/hosting/installation/).
- Conocer el intercambio JSON: [API de Ollama](#/recursos/ia-local-api).
- Para probar tool calling, un modelo que lo soporte; la primera ruta no necesita esta capacidad.

## Conectar n8n y Ollama

| Ubicación de n8n | Dirección de Ollama | Condición |
|---|---|---|
| Mismo equipo, sin contenedor | http://127.0.0.1:11434 | Servicio local en ejecución |
| Docker Desktop; Ollama en el host | http://host.docker.internal:11434 | Host accesible desde el contenedor |
| Misma red Compose | http://ollama:11434 | Servicio denominado ollama |
| Docker Engine en Linux | Dirección de gateway configurada | No asumir que host.docker.internal existe |

localhost dentro de un contenedor apunta al propio contenedor. Amplía en [Redes de Docker Compose](#/recursos/docker-red-dns). No publiques la API de Ollama mediante un túnel abierto; limita el acceso a los servicios que lo requieren.

## Práctica 1: una automatización controlada

En n8n, crea un workflow manual. Añade un nodo Edit Fields con una pregunta ficticia: «¿A qué hora atienden?». Define estos datos de ejemplo (no son datos de una empresa real):

| clave | valor |
|---|---|
| horario | Lunes a viernes de 09:00 a 18:00 |
| canal | soporte@example.invalid |

Añade HTTP Request: POST a /api/chat en la dirección correspondiente. Usa la estructura JSON del [apunte de API](#/recursos/ia-local-api), sustituyendo el mensaje del sistema por «Clasifica la pregunta como horario, canal u otro» y el esquema por un campo categoria con esos tres valores.

Analiza message.content como JSON. Usa un nodo Switch para seleccionar horario, canal u otro. En las dos primeras rutas responde con los datos exactos de la tabla; en la última pide una aclaración. El modelo no puede inventar horarios ni contactos.

## Práctica 2: un agente con una herramienta

En un workflow separado, conecta un AI Agent con Ollama Chat Model (configura su credencial con la URL de la instancia) y una herramienta de consulta de solo lectura. La herramienta acepta una clave de la lista horario, canal; devuelve el dato fijo de la tabla anterior.

Comprueba en la documentación de n8n y en la ficha del modelo que tool calling esté soportado. Limita las iteraciones del agente, valida el argumento y no permitas escrituras. Si el modelo no puede utilizar herramientas de forma fiable, conserva la ruta determinista de la primera práctica.

**Seguridad:** no entregues consolas, credenciales, SQL arbitrario ni acceso general a archivos al modelo. Cada herramienta debe tener un propósito y permisos mínimos.

**Resultado esperado:** distinguir una automatización que sigue reglas de un agente que solicita herramientas. El ejemplo es un diseño de práctica, no un workflow ejecutado.

## Fuentes y alcance

- [https://docs.n8n.io/integrations/builtin/credentials/ollama/](https://docs.n8n.io/integrations/builtin/credentials/ollama/)
- [https://docs.ollama.com/capabilities/tool-calling](https://docs.ollama.com/capabilities/tool-calling)
- [https://docs.ollama.com/api/chat](https://docs.ollama.com/api/chat)
- [https://docs.ollama.com/faq](https://docs.ollama.com/faq)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Ejercicios propuestos, no evidencia de ejecución.*
