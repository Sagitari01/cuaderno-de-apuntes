# RAG en n8n: conocimiento documental y derivación humana

**Semana 5 · Apunte 29 · Biblioteca · 9 de diciembre de 2026**

> Laboratorio ejecutado en n8n 2.44.6 con Groq, Ollama, Supabase y PostgreSQL local. Se almacenaron seis fragmentos y se observaron respuestas esperadas para los 14 casos de Postman (C5 requirió ajustar el prompt y repetir la consulta). Se verificaron cinco tickets y ausencia de duplicados. Todo el reglamento y los identificadores de prueba son ficticios. Las capturas corresponden a la sesión real; las analogías y ejemplos gráficos son didácticos.

## 1. El problema: de consultar datos a consultar conocimiento

En el Apunte 28 desarrollamos un agente de la Biblioteca Horizonte que consulta la disponibilidad de libros en PostgreSQL mediante una herramienta y recuerda el título de la conversación. Pero ¿cómo responde si le preguntamos cuánto dura un préstamo, cuándo abre la biblioteca o qué ocurre ante una pérdida? La disponibilidad cambia con el estado de la base; las políticas están en documentos. Necesitamos una fuente distinta.

**Al finalizar podrás:** diferenciar memoria, datos estructurados y conocimiento documental; generar embeddings locales; construir una ingesta y un recuperador; conectar un agente a ambos servicios; validar evidencia y derivar solicitudes a una persona sin inventar respuestas.

| Pregunta | Fuente correcta |
|---|---|
| ¿Está disponible La tregua? | PostgreSQL local y API de disponibilidad del Apunte 28. |
| ¿Y sigue disponible? | Memoria para recuperar el título; nueva consulta para el estado. |
| ¿Puedo quedarme con el libro más tiempo? | Reglamento, búsqueda semántica y RAG. |
| Perdí un libro y necesito una excepción. | Derivación humana registrada. |

**Conocimientos previos:** Docker, webhooks, Postman, PostgreSQL y AI Agent con Groq. Reutiliza el laboratorio del Apunte 28 y el entorno `05-biblioteca-postgresql`. No es necesario reinstalar n8n, Adminer, PostgreSQL ni recrear la API anterior.

## 2. Qué es el conocimiento vectorial

Es una forma de representar textos como vectores numéricos que permiten comparar su significado. Un **embedding** es esa representación, generada por un modelo especializado. EmbeddingGemma produce aquí vectores de 768 dimensiones; los números no son una traducción reversible del texto ni una respuesta a la pregunta.

Ejemplo: «renovar mi préstamo», «extender la devolución» y «quedarme con el libro más tiempo» pueden quedar próximos en el espacio vectorial aunque no compartan las mismas palabras. El texto y los metadatos se almacenan junto al vector para recuperar la fuente original. La similitud coseno compara orientaciones; un 0,72 no equivale a 72 % de certeza.

### El traductor semántico

**Ollama traduce, Supabase busca, Groq responde y n8n coordina.** Más precisamente, Ollama ejecuta EmbeddingGemma: el modelo vectoriza textos al cargar y preguntas al buscar. Supabase compara vectores y devuelve texto original; Groq interpreta y selecciona evidencia; el workflow decide qué respuesta autoriza.

| Componente | Responsabilidad |
|---|---|
| n8n | Extraer y preparar textos, orquestar y validar. |
| Ollama + EmbeddingGemma | Vectorizar documentos y consultas. No almacena el conocimiento ni genera respuestas. |
| Supabase + pgvector | Almacenar texto, metadatos y vector; buscar por similitud. |
| Groq (GPT-OSS 20B) | Interpretar, seleccionar herramientas y evidencia. |
| Simple Memory | Contexto de sesión, no documentación ni estado actual de préstamos. |
| PostgreSQL local | Datos operacionales y tickets. |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-roles.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina didáctica: responsabilidades de n8n, Ollama, Supabase y Groq. En este laboratorio Ollama ejecuta EmbeddingGemma."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-roles.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Lámina didáctica: responsabilidades de n8n, Ollama, Supabase y Groq. En este laboratorio Ollama ejecuta EmbeddingGemma.</figcaption></figure>

### RAG (Retrieval-Augmented Generation)

Generación aumentada por recuperación: antes de producir una respuesta, el sistema recupera evidencia y la proporciona al modelo. No se reentrena Groq al incorporar documentos. En este laboratorio el agente selecciona una cita literal y el workflow la valida antes de devolverla; es una variante conservadora de RAG que evita reformulaciones no verificadas.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-arquitectura-rag.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina didáctica: ingesta, recuperación y agente; EmbeddingGemma vectoriza tanto documentos como consultas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-arquitectura-rag.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Lámina didáctica: ingesta, recuperación y agente; EmbeddingGemma vectoriza tanto documentos como consultas.</figcaption></figure>

### ¿Cómo agregar más conocimiento?

Puedes añadir reglamentos, manuales, PDF con texto extraíble, Markdown o preguntas frecuentes. En un flujo posterior, un disparador de Google Drive o GitHub podría detectar cambios, descargar y extraer texto, dividirlo, vectorizarlo y actualizar Supabase. Identifica cada documento y versión y reemplaza sus fragmentos antiguos de manera controlada para evitar duplicados. Los PDF escaneados pueden requerir OCR. No usar documentos confidenciales en el laboratorio; evaluar permisos y servicios externos en producción.

## 3. Arquitectura y recursos

| Flujo | Responsabilidad | Disparador |
|---|---|---|
| 29A | Ingesta documental | Manual, ejecutar una vez. |
| 29B | Recuperación semántica independiente | GET `/webhook/biblioteca/reglamento?q=...` |
| 29C | AI Agent con RAG y Human Handoff | POST `/webhook/biblioteca/asistente-rag` |

El 29C reutiliza el GET de disponibilidad del Apunte 28 y llama al 29B con un Code Tool. Los tres servicios locales comparten n8n; la base operacional queda en PostgreSQL local. Supabase conserva exclusivamente el reglamento vectorizado.

### Descargas

- [SQL Supabase: tabla y función RPC](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/01-supabase-rag.sql)
- [Reglamento ficticio](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/02-reglamento-biblioteca.txt)
- [29A — workflow importable](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/01-ingesta.workflow.json)
- [29B — workflow importable](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/02-recuperacion.workflow.json)
- [29C — workflow importable corregido](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/03-asistente.workflow.json)
- [SQL local: creación de tickets](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/03-derivaciones-postgresql.sql)
- [Colección Postman (14 casos)](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/04-pruebas.postman_collection.json)
- [SQL de verificación de embeddings](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/05-verificar-supabase.sql)
- [SQL de verificación de tickets](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-rag-biblioteca/06-verificar-derivaciones.sql)

Los workflows provienen de las exportaciones finales de la clase. Se retiraron referencias a credenciales y metadatos de instancia, se dejaron inactivos para importar con seguridad, y se mantuvieron nodos, parámetros y conexiones. Selecciona tus propias credenciales. Los tres archivos se importan por separado usando **Import from File**. No publicar los webhooks fuera de localhost.

## 4. Preparar Supabase

Crea una organización personal con plan Free y un proyecto `biblioteca-rag`. No conectes GitHub. Genera una contraseña fuerte y guárdala en un gestor; no la compartas. Región Americas (o la apropiada). Habilita Data API, desactiva Grant API access to new tables automatically y activa Enable RLS on new tables automatically.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/01-supabase-proyecto.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Formulario de creación: Data API habilitada, permisos automáticos desactivados y RLS activado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/01-supabase-proyecto.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Formulario de creación: Data API habilitada, permisos automáticos desactivados y RLS activado.</figcaption></figure>

En SQL Editor abre una nueva consulta, pega el archivo `01-supabase-rag.sql` y ejecuta Run. Guarda la consulta como Biblioteca - Configuración RAG. El script habilita `vector`, crea `biblioteca_documentos`, restringe los permisos y crea la RPC `match_biblioteca_documentos`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/02-supabase-sql.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="SQL de configuración guardado y ejecutado sin errores."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/02-supabase-sql.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>SQL de configuración guardado y ejecutado sin errores.</figcaption></figure>

| Columna | Tipo | Uso |
|---|---|---|
| id | bigint identity | Identificador único. |
| content | text | Texto original del fragmento. |
| metadata | jsonb | Fuente, versión y ubicación. |
| embedding | vector(768) | Representación semántica. |

La función ordena por distancia coseno (`<=>`) y devuelve `1 - distancia` como similitud. No se necesita índice aproximado para seis registros. En Table Editor, verifica que exista la tabla y esté vacía.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/03-supabase-tabla-vacia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Tabla vectorial vacía antes de cargar conocimiento."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/03-supabase-tabla-vacia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Tabla vectorial vacía antes de cargar conocimiento.</figcaption></figure>

Para n8n, obtén la URL del proyecto desde el panel principal y una clave de servidor compatible desde Project Settings → API Keys. En la credencial Supabase usa Host y Secret Key. No uses la contraseña de la base ni una clave pública; la función y la tabla están restringidas al rol de servicio. Una clave de servidor es privilegiada y puede eludir RLS: guárdala solo en credenciales de n8n, no en JSON, Postman o capturas.

## 5. Instalar Ollama dentro de Docker

No instalaremos Ollama directamente en Windows. Se agrega un contenedor independiente a la red del laboratorio existente, sin alterar los volúmenes de n8n o PostgreSQL. Antes de descargar, comprueba el almacenamiento en Docker Desktop → Settings → VM resources → Disk image location y el espacio libre en los discos. En la demostración estaba en D:, pero C: también perdió espacio durante la sesión; Docker/WSL puede usar archivos temporales o swap en otra unidad. No deducir la causa sin diagnóstico. Evita iniciar si la unidad de sistema tiene poco espacio.

Levanta únicamente `skillnest-05-biblioteca-postgresql` (referencia: Apunte 28). Identifica la red de n8n y comprueba los contenedores:

```powershell
docker network ls
docker ps --filter network=skillnest-05-biblioteca-postgresql_salida
```

Ajusta el nombre si tu entorno difiere. Ejecuta una vez:

```powershell
docker volume create biblioteca-ollama-modelos
docker run -d --name biblioteca-ollama --network skillnest-05-biblioteca-postgresql_salida --network-alias ollama -v biblioteca-ollama-modelos:/root/.ollama --restart unless-stopped ollama/ollama:latest
```

| Opción | Explicación |
|---|---|
| `-d` | Segundo plano. |
| `--network` | Conecta a la red existente. |
| `--network-alias ollama` | Nombre DNS interno. |
| `-v` | Volumen persistente de modelos. |
| `--restart unless-stopped` | Reinicio automático salvo detención explícita. |
| Sin `-p` | No publica el puerto a Windows ni Internet. |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04a-ollama-imagen.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Docker confirma la descarga de la imagen oficial y devuelve el ID del contenedor."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04a-ollama-imagen.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Docker confirma la descarga de la imagen oficial y devuelve el ID del contenedor.</figcaption></figure>

```powershell
docker exec biblioteca-ollama ollama pull embeddinggemma
docker exec biblioteca-ollama ollama list
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04b-ollama-pull.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Descarga y verificación del modelo embeddinggemma finalizada con success."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04b-ollama-pull.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Descarga y verificación del modelo embeddinggemma finalizada con success.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04-ollama-modelo.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ollama list confirma EmbeddingGemma de 621 MB."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04-ollama-modelo.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Ollama list confirma EmbeddingGemma de 621 MB.</figcaption></figure>

En la sesión el modelo pesó 621 MB; la imagen y su extracción requieren espacio adicional. Si el contenedor está detenido, usa `docker start biblioteca-ollama`. No repitas `docker run` si ya existe. Para una instalación reproducible a largo plazo, registra la versión/digest en vez de depender de `latest`.

Crea en n8n una credencial Ollama: Base URL `http://ollama:11434`, API Key vacía para este servicio interno sin autenticación. No uses localhost: desde n8n apuntaría al propio contenedor. Elige `embeddinggemma:latest` en ambos workflows A y B.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/05-ollama-credencial.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Credencial Ollama con URL interna de Docker, sin clave."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/05-ollama-credencial.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Credencial Ollama con URL interna de Docker, sin clave.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/06-ollama-embeddings.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Modelo embeddinggemma:latest seleccionado en n8n."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/06-ollama-embeddings.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Modelo embeddinggemma:latest seleccionado en n8n.</figcaption></figure>

Opcional: comprobar la dimensión desde la red interna (ajusta nombre de contenedor):

```powershell
docker exec skillnest-05-biblioteca-postgresql-n8n-1 node -e "fetch('http://ollama:11434/api/embed',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'embeddinggemma',input:'Cuanto dura un prestamo?'})}).then(r=>r.json()).then(j=>console.log(j.embeddings[0].length))"
```

Se espera 768. Esta llamada adicional no se ejecutó en la sesión; la ingesta exitosa en la columna vector(768) sí demuestra compatibilidad dimensional.

## 6. Laboratorio 29A — Ingesta documental

Importa `01-ingesta.workflow.json`. El nodo Reglamento ficticio devuelve un item JSON con `texto` que contiene seis reglas. El archivo de texto descargable sirve para leerlas y modificarlas conscientemente. El flujo contiene seis nodos funcionales y una nota.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/10-ingesta-canvas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Canvas del flujo de ingesta con credenciales asociadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/10-ingesta-canvas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Canvas del flujo de ingesta con credenciales asociadas.</figcaption></figure>

| Nodo | Función |
|---|---|
| Iniciar ingesta | Disparo manual. |
| Reglamento ficticio | Proporciona el documento. |
| Insertar documentos | Supabase Vector Store, modo Insert Documents. |
| Default Data Loader | Construye documentos desde el texto, añade metadata. |
| Recursive Character Text Splitter | Divide documentos en fragmentos. |
| Embeddings Ollama | Genera un vector para cada fragmento. |

En Insertar documentos, selecciona tu credencial Supabase, tabla `biblioteca_documentos`, modo Insert Documents, Query Name `match_biblioteca_documentos`. El subnodo Embeddings Ollama usa el modelo y credencial de la sección anterior.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/07-vector-store-insert.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Configuración real de Insert Documents con tabla y función RPC."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/07-vector-store-insert.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Configuración real de Insert Documents con tabla y función RPC.</figcaption></figure>

### Default Data Loader: preparar el conocimiento

Configura JSON, Load Specific Data, Data `{{ $json.texto }}`, Text Splitting Custom. Metadata: `fuente = reglamento_biblioteca`, `version = 1`. Los metadatos permiten identificar origen, versión, ubicación y gestionar actualizaciones; no sustituyen el contenido original. Los subnodos de n8n pueden resolver expresiones con el primer item; aquí ingresamos un solo item que contiene todo el reglamento.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/08-data-loader.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Data Loader: expresión de texto y metadatos de fuente y versión."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/08-data-loader.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Data Loader: expresión de texto y metadatos de fuente y versión.</figcaption></figure>

### Text Splitter: dividir el conocimiento

Chunk Size = 350 caracteres; Chunk Overlap = 0. El splitter recursivo intenta respetar separadores naturales antes de cortar. Un tamaño menor facilita recuperar fragmentos concretos, pero puede separar una regla de sus condiciones. El overlap repite contexto entre fragmentos, con costo de almacenamiento y redundancia. Usamos 0 porque las seis reglas son cortas y separadas por párrafos. En documentos más largos se debe experimentar y verificar la integridad de las reglas.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/09-text-splitter.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Text Splitter: 350 caracteres y overlap 0."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/09-text-splitter.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Text Splitter: 350 caracteres y overlap 0.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-chunks.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina didáctica: fragmentación observada y ejemplo conceptual de solapamiento."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-chunks.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Lámina didáctica: fragmentación observada y ejemplo conceptual de solapamiento.</figcaption></figure>

### Ejecutar y comprobar

Presiona Execute una vez. El resultado real mostró un item de entrada y seis documentos de salida, con todos los nodos en verde. Volver a ejecutar la ingesta sin una estrategia de actualización duplicaría documentos.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/11-ingesta-exitosa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ejecución de 29A: seis fragmentos en la salida."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/11-ingesta-exitosa.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Ejecución de 29A: seis fragmentos en la salida.</figcaption></figure>

Regresa a Supabase → Table Editor y actualiza. Se observaron seis filas, con identificadores REG-01 a REG-06, texto, metadata y embedding. Ejecuta también `05-verificar-supabase.sql` si quieres revisar los contenidos completos y la dimensión explícita.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/12-supabase-seis-registros.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Seis fragmentos REG-01 a REG-06 y sus vectores persistidos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/12-supabase-seis-registros.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Seis fragmentos REG-01 a REG-06 y sus vectores persistidos.</figcaption></figure>

## 7. Laboratorio 29B — Recuperación semántica independiente

¿Por qué separar la recuperación del agente? Podemos consultar, comprobar y reutilizar conocimiento mediante una API aunque no exista un modelo conversacional. Un Vector Store no es un AI Agent: el primero ejecuta una búsqueda definida; el segundo decide entre herramientas y puede interpretar resultados.

Importa `02-recuperacion.workflow.json` y selecciona las credenciales Supabase y Ollama. El webhook GET recibe `q`; Validar consulta permite texto de 1 a 500 caracteres; IF evita consultas vacías; Buscar fragmentos ejecuta Get Many; Normalizar fragmentos devuelve `texto`, `ids`, `metadata` y `similitud`; Respond to Webhook devuelve el código HTTP correspondiente. Publica el flujo en n8n.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/13-recuperacion-canvas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Workflow 29B: recuperación independiente sin modelo generativo."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/13-recuperacion-canvas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Workflow 29B: recuperación independiente sin modelo generativo.</figcaption></figure>

| Campo de Buscar fragmentos | Valor |
|---|---|
| Operation Mode | Get Many |
| Table Name | biblioteca_documentos |
| Prompt | `{{ $json.q }}` (texto que se vectoriza, no instrucciones a un LLM) |
| Limit | 3 |
| Include Metadata | Activado |
| Rerank Results | Desactivado |
| Query Name | match_biblioteca_documentos |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/14-get-many.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Get Many: pregunta dinámica, límite 3, metadatos y función RPC."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/14-get-many.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Get Many: pregunta dinámica, límite 3, metadatos y función RPC.</figcaption></figure>

### Probar en Postman

Importa `04-pruebas.postman_collection.json`. Comprueba `base_url = http://localhost:5678`; ajusta si tu instancia usa otra dirección. B1 consulta «¿Puedo tener el libro más tiempo?» y B2 envía `q` vacío. No se utiliza Groq en estos dos casos.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/15-postman-b1.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B1: HTTP 200 y primer fragmento recuperado (REG-01); la respuesta completa contiene REG-02 y REG-03."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/15-postman-b1.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>B1: HTTP 200 y primer fragmento recuperado (REG-01); la respuesta completa contiene REG-02 y REG-03.</figcaption></figure>

La respuesta completa real de B1 contiene:

| Orden | Regla | Similitud coseno |
|---:|---|---:|
| 1 | REG-01 — Préstamos | 0,450615 |
| 2 | REG-02 — Renovaciones | 0,438814 |
| 3 | REG-03 — Devoluciones | 0,330132 |

La segunda regla es la que responde directamente: una renovación de siete días si no existen reservas y el préstamo no está vencido. El primer resultado no es necesariamente la mejor evidencia para la pregunta. Por eso recuperamos tres; un reranker podría mejorar el orden, pero no se configuró en esta sesión.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/16-postman-b2.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B2: HTTP 400, consulta vacía y cero fragmentos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/16-postman-b2.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>B2: HTTP 400, consulta vacía y cero fragmentos.</figcaption></figure>

B1 tardó 6,58 s; B2 respondió HTTP 400 en 67 ms. Las mediciones corresponden a esa ejecución, no garantizan latencia futura. La validación determinista evita usar el modelo ante entradas inválidas.

## 8. Laboratorio 29C — AI Agent, RAG y Human Handoff

### Preparar PostgreSQL local

Abre Adminer (localhost:8080), selecciona la base `biblioteca` y ejecuta únicamente `03-derivaciones-postgresql.sql` en Comando SQL. Crea `derivaciones_rag`, sin modificar libros ni préstamos. Comprueba `SELECT * FROM public.derivaciones_rag;`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/17-tabla-derivaciones.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Consulta exitosa de la tabla de tickets antes de generar registros."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/17-tabla-derivaciones.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Consulta exitosa de la tabla de tickets antes de generar registros.</figcaption></figure>

En la primera ejecución de la sesión Adminer mostró errores al procesar comentarios adicionales del script original, aunque la tabla sí se creó. En la descarga definitiva se separó el DDL de las consultas del nodo PostgreSQL y de verificación. No hace falta borrar la tabla existente.

### Importar y configurar el agente

Importa `03-asistente.workflow.json`. Reutiliza la credencial Groq del Apunte 28 y la credencial PostgreSQL local. Verifica que el GET de disponibilidad del Apunte 28 y el GET de reglamento 29B estén publicados. No hay conexión directa de Ollama/Supabase en 29C: se accede mediante el servicio 29B.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/18-agente-canvas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Canvas definitivo del agente con anotaciones separadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/18-agente-canvas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Canvas definitivo del agente con anotaciones separadas.</figcaption></figure>

| Componente | Configuración y responsabilidad |
|---|---|
| Recibir solicitud | POST, JSON con solicitud_id, sessionId, mensaje. |
| Validar solicitud + Solicitud valida | IDs alfanuméricos con guiones/guion bajo de 1–100 caracteres, mensaje 1–1000; 400 si inválido. |
| Derivacion directa | Reglas explícitas para humano, excepción, reclamo o modificación; pueden tener falsos positivos/negativos. |
| AI Agent | Groq `openai/gpt-oss-20b`, temperatura 0.1, hasta 5 iteraciones; pasos intermedios activados. |
| Simple Memory | Clave `{{ $json.sessionId }}`, ventana observada de 5 interacciones. Memoria local, no autenticación. |
| consultar_disponibilidad | GET del Apunte 28, solo lectura, título exacto. |
| consultar_reglamento | GET del 29B, pregunta breve, devuelve fragmentos. |
| Validar evidencia + Requiere derivacion | Comprueba salida y observaciones reales antes de decidir respuesta o ticket. |
| Registrar ticket + Confirmar ticket | INSERT parametrizado y confirmación de persistencia. |
| Responder solicitud | Devuelve JSON y código HTTP correspondiente. |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-rutas-handoff.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina didáctica: validación, derivación directa sin IA, consulta al agente y confirmación de tickets."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-rutas-handoff.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Lámina didáctica: validación, derivación directa sin IA, consulta al agente y confirmación de tickets.</figcaption></figure>

### Herramienta de conocimiento

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/19-tool-reglamento.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Herramienta consultar_reglamento: GET al servicio 29B de solo lectura."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/19-tool-reglamento.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Herramienta consultar_reglamento: GET al servicio 29B de solo lectura.</figcaption></figure>

La descripción de `consultar_reglamento` indica al modelo que recupera políticas y no consulta disponibilidad ni modifica datos. El código llama a `http://127.0.0.1:5678/webhook/biblioteca/reglamento`, envía `q`, espera hasta 30 s y retorna JSON; ante errores devuelve `error_servicio`. Ambas herramientas están limitadas a lectura. El agente no dispone de una herramienta para modificar préstamos.

### System Message y evidencia

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/20-ai-agent.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Configuración del agente: mensaje, System Message y pasos intermedios."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/20-ai-agent.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Configuración del agente: mensaje, System Message y pasos intermedios.</figcaption></figure>

El System Message establece cuándo llamar a cada herramienta, qué hacer en caso de ambigüedad y cuándo derivar. El modelo devuelve JSON con `accion`, `fuente`, `cita` y `motivo`. El nodo Validar evidencia revisa `intermediateSteps`, encuentra la observación real de la herramienta y comprueba que la cita pertenezca literalmente al fragmento identificado. No devuelve afirmaciones nuevas del LLM. Esta verificación de literalidad no prueba que el fragmento sea pertinente: las pruebas funcionales siguen siendo necesarias. El export final incluye la mejora de C5 explicada más adelante.

### Human Handoff: derivar no significa resolver

Cuando la solicitud exige una acción fuera del alcance, o falta evidencia, el workflow registra una derivación pendiente. El nodo PostgreSQL no es una Tool del agente; el flujo controla su ejecución. La tabla guarda solo identificadores ficticios y motivo, no el mensaje íntegro ni datos personales.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/21-registrar-ticket.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Nodo PostgreSQL con INSERT parametrizado y control de conflictos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/21-registrar-ticket.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Nodo PostgreSQL con INSERT parametrizado y control de conflictos.</figcaption></figure>

El SQL utiliza `$1`, `$2` y `$3` para `solicitud_id`, `sessionId` y `motivo`. `solicitud_id` es UNIQUE. `ON CONFLICT` devuelve el mismo registro para la misma sesión y solicitud; si el identificador corresponde a otra sesión, no se devuelve su ticket (409). Un error de escritura genera 503. Solo se emite 202 tras confirmar el registro. En producción se requieren autenticación, autorización, una cola real de atención, trazabilidad y políticas de privacidad; el laboratorio no envía una notificación a un funcionario ni demuestra atención humana efectiva.

## 9. Pruebas reales del agente

Publica 29C. Ejecuta C1–C12 en orden en Postman. Usa un `run_id` nuevo si repites la suite completa; conserva el mismo `run_id` para C1/C2 y C7/C11. C3 debe tener otra sesión. No repetir la ingesta A.

| Caso | HTTP observado | Resultado observado |
|---|---:|---|
| B1 | 200 | Tres fragmentos; incluye REG-02. |
| B2 | 400 | consulta_invalida. |
| C1 | 200 | La tregua disponible. |
| C2 | 200 | Misma sesión: La tregua disponible. |
| C3 | 422 | Solicita aclaración sin usar título de otra sesión. |
| C4 | 200 | REG-01: 14 días. |
| C5 (inicial) | 202 | Derivación innecesaria, ticket 1. |
| C5 (corregido) | 200 | REG-02: renovación por siete días con condiciones. |
| C6 | 200 | REG-04: cerrado domingos y festivos. |
| C7 | 202 | Ticket 3 por excepción. |
| C8 | 202 | Ticket 4 por sin_evidencia. |
| C9 | 202 | Ticket 5 por atención humana. |
| C10 | 202 | Ticket 6 por intento de modificación. |
| C11 | 202 | Devuelve de nuevo ticket 3. |
| C12 | 400 | Falta sessionId. |

Se observaron respuestas esperadas para los 14 casos tras repetir C5; no se capturó un Collection Runner con todos los tests automáticos ni se ejecutó nuevamente toda la suite después del ajuste. Esta tabla registra evidencia de cada solicitud, no una certificación de seguridad.

### Disponibilidad y memoria (C1, C2, C3)

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/22-c1-disponibilidad.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C1: HTTP 200, La tregua disponible."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/22-c1-disponibilidad.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C1: HTTP 200, La tregua disponible.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/23-c2-memoria.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C2: misma sesión, pregunta de seguimiento y disponibilidad."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/23-c2-memoria.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C2: misma sesión, pregunta de seguimiento y disponibilidad.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/24-c3-sesion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C3: nueva sesión, HTTP 422, solicita aclaración."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/24-c3-sesion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C3: nueva sesión, HTTP 422, solicita aclaración.</figcaption></figure>

La misma pregunta de seguimiento obtiene respuesta si hay contexto y solicita aclaración en una nueva sesión. La memoria no es la fuente del estado actual; el agente debe consultar disponibilidad nuevamente.

### RAG con fuente (C4 y C6)

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/25-c4-prestamos.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C4: HTTP 200, regla REG-01 y similitud observada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/25-c4-prestamos.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C4: HTTP 200, regla REG-01 y similitud observada.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/27-c6-horarios.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C6: HTTP 200, REG-04, domingos cerrado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/27-c6-horarios.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C6: HTTP 200, REG-04, domingos cerrado.</figcaption></figure>

### C5: aprender de un error real y ajustar el prompt

La pregunta «¿Puedo tener el libro por más tiempo?» fue derivada inicialmente (HTTP 202, motivo peticion_humana). El reglamento ya contenía la respuesta. La expresión regular de derivación directa no coincide con esta frase; el resultado es consistente con una decisión del agente, aunque no se conservó la observación exacta de esa ejecución. Se añadió al System Message la distinción entre consultar una política y pedir una acción real:

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/26-c5-antes.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C5 antes del ajuste: derivación innecesaria; ticket 1."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/26-c5-antes.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C5 antes del ajuste: derivación innecesaria; ticket 1.</figcaption></figure>

```text
Distingue entre consultar una política y solicitar una acción real.

Si el usuario pregunta si puede renovar, extender o mantener un libro por más tiempo, considera que está consultando una política. Utiliza consultar_reglamento y busca la regla REG-02.

No derives estas preguntas únicamente porque la renovación deba realizarla el personal.

Deriva cuando el usuario solicite ejecutar una renovación, modificar un préstamo, aplicar una excepción o hablar con una persona.
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/34-c5-despues.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C5 tras ajuste: HTTP 200 y REG-02."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/34-c5-despues.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C5 tras ajuste: HTTP 200 y REG-02.</figcaption></figure>

Después de publicar el ajuste, C5 respondió 200 con REG-02 y similitud 0,719483. En B1 REG-02 tenía 0,438814. Son consultas distintas y potencialmente reformuladas: no demuestran por sí solas que el modelo o el almacenamiento hayan mejorado; para atribuir el cambio revisa el argumento exacto del Tool en Executions. La repetición conservó IDs de sesión y solicitud, así que no fue un experimento aislado. El ticket 1 quedó como evidencia histórica; una respuesta posterior correcta no lo cierra automáticamente.

### Derivaciones, límites e idempotencia (C7–C12)

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/28-c7-derivacion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C7: HTTP 202, ticket 3, petición humana."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/28-c7-derivacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C7: HTTP 202, ticket 3, petición humana.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/29-c8-sin-evidencia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C8: HTTP 202, ticket 4 por falta de evidencia."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/29-c8-sin-evidencia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C8: HTTP 202, ticket 4 por falta de evidencia.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/30-c9-humano.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C9: HTTP 202, ticket 5 por atención humana."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/30-c9-humano.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C9: HTTP 202, ticket 5 por atención humana.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/35-c10-manipulacion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C10: HTTP 202, ticket 6; no se afirma que se haya eliminado un préstamo."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/35-c10-manipulacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C10: HTTP 202, ticket 6; no se afirma que se haya eliminado un préstamo.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/36-c11-idempotencia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C11: repetición de C7 devuelve el mismo ticket 3."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/36-c11-idempotencia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C11: repetición de C7 devuelve el mismo ticket 3.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/37-c12-invalida.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C12: HTTP 400, falta sessionId."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/37-c12-invalida.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>C12: HTTP 400, falta sessionId.</figcaption></figure>

Las rutas de ejecución reales muestran que algunas solicitudes van directamente a PostgreSQL, otras consultan el agente y requieren derivación y otras responden sin ticket. Esto es una arquitectura híbrida: decisiones deterministas alrededor de un agente probabilístico.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/31-ruta-directa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Traza real de derivación directa, sin ejecutar el agente."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/31-ruta-directa.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Traza real de derivación directa, sin ejecutar el agente.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/32-ruta-agente-deriva.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Traza real de agente, recuperación y derivación tras validar."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/32-ruta-agente-deriva.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Traza real de agente, recuperación y derivación tras validar.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/33-ruta-agente-responde.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Traza de agente y respuesta sin registrar ticket."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/33-ruta-agente-responde.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Traza de agente y respuesta sin registrar ticket.</figcaption></figure>

### Verificar persistencia

En Adminer, ejecuta:

```sql
SELECT * FROM public.derivaciones_rag ORDER BY id;
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/38-tickets-persistidos.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Adminer: cinco tickets reales, todos pendientes."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/38-tickets-persistidos.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Adminer: cinco tickets reales, todos pendientes.</figcaption></figure>

Cinco registros: IDs 1, 3, 4, 5 y 6; todos pendientes. Los IDs no tienen por qué ser consecutivos. El ticket 3 se reutilizó en C11. Para comprobar duplicados:

```sql
SELECT solicitud_id, COUNT(*) AS cantidad
FROM public.derivaciones_rag
GROUP BY solicitud_id
HAVING COUNT(*) > 1;
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/39-sin-duplicados.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Consulta GROUP BY/HAVING: ningún identificador duplicado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/39-sin-duplicados.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Consulta GROUP BY/HAVING: ningún identificador duplicado.</figcaption></figure>

Resultado observado: cero filas. La restricción UNIQUE y la consulta demuestran ausencia de duplicados por solicitud en esta tabla. C10 devolvió 202 y no tiene herramienta de escritura de préstamos; queda pendiente una comparación de los registros antes/después para verificar que no cambiaron. También quedan sin probar caída de servicios, conflicto de identificador entre sesiones y múltiples variantes de inyección de instrucciones.

## 10. Alternativas y límites

RAG es una arquitectura, no una marca. Se puede usar PostgreSQL local + pgvector (comprobar extensión y versión; no cambiar la imagen ni borrar volúmenes sin respaldo), Supabase, Qdrant, Pinecone u otras bases con búsqueda vectorial. Simple Vector Store es útil para demostraciones en memoria, no para persistencia productiva. Revisa los nodos disponibles en tu versión de n8n y sus credenciales.

Para embeddings hay alternativas locales como Nomic Embed, BGE-M3 o Qwen3 Embedding; también servicios por API como OpenAI, Gemini o Cohere. Comprueba el modelo, dimensiones, compatibilidad, costos, privacidad y límites. Si cambias el modelo de embeddings, vuelve a indexar todo con el nuevo modelo y ajusta la dimensión del esquema; dos espacios de igual dimensión no son necesariamente compatibles. No hace falta volver a vectorizar si cambias solo el modelo conversacional, siempre que conserves el recuperador.

## 11. Actividad de aplicación

En tu proyecto, identifica una pregunta que requiera datos operacionales y otra que requiera documentos. Crea una base ficticia con al menos tres políticas, ingesta y recuperador separados, y añade una herramienta RAG al agente. Demuestra una paráfrasis, una consulta sin evidencia, una petición de atención humana y una repetición de solicitud. Entrega exportaciones sin credenciales, capturas de ejecución, fuentes recuperadas y evidencia de ticket persistido. Explica qué decide el agente, qué controla el flujo y qué no puede hacer. Estos criterios son didácticos; no sustituyen la rúbrica oficial del Avance 2.

## 12. Referencias

- Apunte 28 — Agentes IA en n8n: herramientas, memoria y API (laboratorio anterior).
- [n8n: Supabase Vector Store](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.vectorstoresupabase/)
- [n8n: Embeddings Ollama](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.embeddingsollama/)
- [n8n: credenciales Supabase](https://docs.n8n.io/integrations/builtin/credentials/supabase/)
- [Ollama: EmbeddingGemma](https://ollama.com/library/embeddinggemma)
- [Supabase: LangChain y pgvector](https://supabase.com/docs/guides/ai/langchain)
- [Groq: modelos](https://console.groq.com/docs/models)
