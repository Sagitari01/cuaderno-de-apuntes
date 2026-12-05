# De Ollama a n8n: tu primer agente local controlado

**Nivel:** Intermedio · **Tecnología:** IA, Ollama, n8n, Docker, PostgreSQL

## Del texto a la acción

Una automatización determinista ejecuta pasos definidos. Un agente puede solicitar una herramienta según la interpretación de una entrada; un orquestador valida la solicitud y ejecuta únicamente las herramientas permitidas. El modelo no adquiere permisos por sí solo.

## Cómo se conectan los servicios

| Ubicación de n8n | Dirección de Ollama | Condición |
|---|---|---|
| Mismo host, sin Docker | http://127.0.0.1:11434 | Servicio local en ejecución |
| Docker Desktop; Ollama en el host | http://host.docker.internal:11434 | Host accesible desde el contenedor |
| Ambos en una misma red Compose | http://ollama:11434 | Servicio llamado ollama |
| Linux Docker Engine, Ollama en host | Dirección de gateway configurada | No asumir que host.docker.internal existe automáticamente |

localhost dentro de n8n en Docker apunta a ese contenedor, no al computador anfitrión. Si la API no responde, verifica red, dirección de escucha y firewall. No publiques Ollama mediante un túnel abierto; limita acceso a redes de laboratorio y utiliza autenticación si hay acceso remoto. Para Apple Silicon, considera instalar Ollama nativamente para utilizar su aceleración.

## Ruta de práctica propuesta

1. Levanta la Biblioteca PostgreSQL existente sin reemplazar Groq.
2. Ejecuta Ollama en el host y carga un modelo que se ajuste al equipo.
3. En n8n, crea un HTTP Request hacia /api/chat; usa la estructura del [apunte API](#/recursos/ia-local-api). La alternativa Ollama Chat Model requiere una credencial con la URL de instancia; comprueba que la versión instalada ofrezca las capacidades necesarias.
4. Analiza message.content y valida intención y título.
5. Para disponibilidad, invoca una consulta SQL fija y parametrizada, con cuenta de solo lectura.
6. Si faltan datos, devuelve una aclaración sin consultar la base. Para préstamos, no ejecutas escrituras en este ejercicio.
7. Devuelve la información obtenida de PostgreSQL, no una disponibilidad inventada por el modelo.

## Evolución a un agente con herramientas

Define una única herramienta, consultar_disponibilidad(titulo). Un modelo con tool calling puede pedir su uso. El orquestador verifica que exista esa herramienta, valida el argumento, limita los pasos y llama al sistema. Después devuelve el resultado al modelo. Si el modelo no admite herramientas o falla, usa la ruta determinista con JSON.

**Seguridad:** no entregues al modelo una consola, credenciales ni SQL arbitrario. Utiliza una lista de herramientas permitidas, parámetros, límites de pasos y permisos mínimos. Toda escritura requiere una regla de negocio y aprobación explícita.

**Actividad:** compara la misma consulta con Groq y Ollama, usando datos ficticios, y registra intención, consulta realizada y resultado real. El diseño es una propuesta de continuidad, no un workflow probado ni una modificación de los laboratorios originales.

## Fuentes y alcance

- [https://docs.n8n.io/integrations/builtin/credentials/ollama/](https://docs.n8n.io/integrations/builtin/credentials/ollama/)
- [https://docs.ollama.com/capabilities/tool-calling](https://docs.ollama.com/capabilities/tool-calling)
- [https://docs.ollama.com/api/chat](https://docs.ollama.com/api/chat)
- [https://docs.ollama.com/faq](https://docs.ollama.com/faq)

*Cuaderno de Apuntes · Más allá de la clase · IA local · 05-12-2026. Base técnica: investigaciones Gemini fases 1 y 2; contraste documental de fuentes oficiales. Ejercicios propuestos, no evidencia de ejecución.*
