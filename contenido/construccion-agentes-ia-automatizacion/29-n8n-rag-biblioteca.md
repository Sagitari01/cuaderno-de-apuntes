# RAG en n8n: conocimiento documental y derivación humana

**Seguridad de la práctica:** selecciona tus propias credenciales en n8n. No copies las claves de Supabase, Groq ni la contraseña de PostgreSQL dentro de los JSON, las notas adhesivas o las imágenes. La clave de servicio de Supabase tiene permisos elevados y debe permanecer en el servidor. Los datos de la biblioteca son ficticios.

**Semana 5 · Apunte 29 · Biblioteca · 9 de diciembre de 2026**

> Laboratorio ejecutado en n8n 2.44.6 con Groq, Ollama, Supabase y PostgreSQL local. Se almacenaron seis fragmentos y se observaron respuestas esperadas para los 14 casos de Postman (C5 requirió ajustar el prompt y repetir la consulta). Se verificaron cinco tickets y ausencia de duplicados. Todo el reglamento y los identificadores de prueba son ficticios. Las capturas corresponden a la sesión real; las analogías y ejemplos gráficos son didácticos.

<!-- secciones: desplegables -->

**Ruta de lectura:** empieza por las secciones 1–3; prepara Supabase y Ollama (4–5); ejecuta A, B y C en orden (6–8); comprueba con las pruebas de la sección 9 y cierra con la analogía del bibliotecario en 12. Abre cada sección cuando la necesites. Las láminas conceptuales son explicaciones; las capturas de configuración y resultados son evidencias de la sesión.

## 1. El problema: de consultar datos a consultar conocimiento

En el Apunte 28 desarrollamos un agente de la Biblioteca Horizonte que consulta la disponibilidad de libros en PostgreSQL mediante una herramienta y recuerda el título de la conversación. Pero ¿cómo responde si le preguntamos cuánto dura un préstamo, cuándo abre la biblioteca o qué ocurre ante una pérdida? La disponibilidad cambia con el estado de la base; las políticas están en documentos. Necesitamos una fuente distinta.

**Al finalizar podrás:** diferenciar memoria, datos estructurados y conocimiento documental; generar embeddings locales; construir una ingesta y un recuperador; conectar un agente a ambos servicios; validar evidencia y derivar solicitudes a una persona sin inventar respuestas.

| Pregunta | Fuente correcta |
|---|---|
| ¿Está disponible La tregua? | PostgreSQL local y API de disponibilidad del Apunte 28. |
| ¿Y sigue disponible? | Memoria para recuperar el título; nueva consulta para el estado. |
| ¿Puedo quedarme con el libro más tiempo? | Reglamento, búsqueda semántica y RAG. |
| Perdí un libro y necesito una excepción. | Derivación humana registrada. |

**Conocimientos previos:** Docker, webhooks, Postman, PostgreSQL y AI Agent con Groq. Reutiliza el [Apunte 28](#/c/construccion-agentes-ia-automatizacion/n8n-agente-biblioteca) y su entorno PostgreSQL. `05-biblioteca-postgresql` fue el nombre de nuestra carpeta de clase, no un requisito. Si ya tienes esos servicios, no reinstales ni recrees la API. Si empiezas desde cero, sigue la ruta de preparación de la sección 3.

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

### Antes de comenzar: qué reutilizamos

| Componente | Procedencia | Primera comprobación |
|---|---|---|
| Docker y Compose de la biblioteca | [Apunte 19](#/c/construccion-agentes-ia-automatizacion/n8n-webhooks-postgresql) y [Apunte 24](#/c/construccion-agentes-ia-automatizacion/docker-compose-avanzado) | n8n, Adminer y postgres aparecen en `docker compose ps`. |
| PostgreSQL de negocio | Base `biblioteca` inicializada con `01-init.sql` | Existen libros y préstamos; no reinicializar volúmenes. |
| n8n y memoria | Misma instancia del Apunte 28; la memoria es de sesión | Abre el editor y selecciona credenciales propias. |
| Servicio GET de disponibilidad | Apunte 28, publicado en la misma instancia | GET devuelve la disponibilidad real de La tregua. |
| Supabase | Nuevo proyecto vectorial de práctica | Tabla `biblioteca_documentos`, inicialmente vacía. |
| Ollama | Nuevo contenedor en la red de n8n | Modelo EmbeddingGemma accesible y vector de 768 dimensiones. |
| Groq | Credencial del Apunte 28 o propia | Modelo conversacional seleccionado; no usar datos reales. |

**Ruta desde cero:** descarga el [Compose base](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/compose.yaml) y el [SQL inicial](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/01-init.sql) en una misma carpeta de laboratorio nueva. Si deseas la variante del Apunte 24, usa su Compose y configuración de puertos en esa misma carpeta, conservando el SQL inicial. Abre una terminal PowerShell en la carpeta, ejecuta `docker compose config --quiet`, y solo si es válido ejecuta `docker compose up -d`. Verifica con `docker compose ps`. No levantes simultáneamente otro laboratorio que use esos puertos. En una carpeta que ya tenga datos, sigue usando su Compose y sus volúmenes; nunca ejecutes `docker compose down -v` para preparar este ejercicio.

Configura n8n, crea las credenciales de PostgreSQL (host interno `postgres`, puerto 5432, base de práctica `biblioteca`) y Groq. Desde el Apunte 28 importa y publica el [workflow GET de disponibilidad](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-agente-biblioteca/biblioteca-servicio-disponibilidad.workflow.json). Comprueba con Postman `GET http://localhost:5678/webhook/biblioteca/disponibilidad?titulo=La%20tregua`. Con los datos iniciales debe estar disponible; si tu catálogo cambió, contrasta el resultado con PostgreSQL. El agente anterior no necesita estar activo para ejecutar 29C.

### Versiones y reproducibilidad

| Componente | Evidencia de la sesión | Etiqueta o versión del recurso |
|---|---|---|
| n8n | 2.44.6 observada en Docker | Compose de inicio y errores: 2.44.6; Compose base de biblioteca: stable (móvil). |
| PostgreSQL | Familia del Compose: 16; versión completa no registrada | postgres:16 (recibe actualizaciones de esa familia). |
| Adminer | Familia del Compose: 4; versión exacta del contenedor no registrada | adminer:4 (móvil dentro de la familia). |
| Ollama | Contenedor y modelo comprobados, versión de motor no registrada | ollama/ollama:latest (móvil). |
| EmbeddingGemma | Vector compatible de 768 dimensiones; tamaño observado 621 MB | embeddinggemma:latest (móvil). |

No confundas estas versiones con typeVersion de los nodos dentro de los JSON. El registro de versiones y digests de la sección 5 permite fijar referencias después de una prueba limpia; no se inventan versiones exactas ausentes de la evidencia.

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

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/01-supabase-proyecto.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Formulario de creación: Data API habilitada, permisos automáticos desactivados y RLS activado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/01-supabase-proyecto.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Formulario de creación: Data API habilitada, permisos automáticos desactivados y RLS activado.</figcaption></figure>

En SQL Editor abre una nueva consulta, pega el archivo `01-supabase-rag.sql` y ejecuta Run. Guarda la consulta como Biblioteca - Configuración RAG. El script habilita `vector`, crea `biblioteca_documentos`, restringe los permisos y crea la RPC `match_biblioteca_documentos`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/02-supabase-sql.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="SQL de configuración guardado y ejecutado sin errores."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/02-supabase-sql.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · SQL de configuración guardado y ejecutado sin errores.</figcaption></figure>

| Columna | Tipo | Uso |
|---|---|---|
| id | bigint identity | Identificador único. |
| content | text | Texto original del fragmento. |
| metadata | jsonb | Fuente, versión y ubicación. |
| embedding | vector(768) | Representación semántica. |

La función ordena por distancia coseno (`<=>`) y devuelve `1 - distancia` como similitud. No se necesita índice aproximado para seis registros. En Table Editor, verifica que exista la tabla y esté vacía.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/03-supabase-tabla-vacia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Tabla vectorial vacía antes de cargar conocimiento."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/03-supabase-tabla-vacia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Tabla vectorial vacía antes de cargar conocimiento.</figcaption></figure>

Para n8n, obtén la URL del proyecto desde el panel principal y una clave de servidor compatible desde Project Settings → API Keys. En la credencial Supabase usa Host y Secret Key. No uses la contraseña de la base ni una clave pública; la función y la tabla están restringidas al rol de servicio. Una clave de servidor es privilegiada y puede eludir RLS: guárdala solo en credenciales de n8n, no en JSON, Postman o capturas.

## 5. Instalar Ollama dentro de Docker

No instalaremos Ollama directamente en Windows. Se agrega un contenedor independiente a la red del laboratorio existente, sin alterar los volúmenes de n8n o PostgreSQL. Antes de descargar, comprueba el almacenamiento en Docker Desktop → Settings → VM resources → Disk image location y el espacio libre en los discos. En la demostración estaba en D:, pero C: también perdió espacio durante la sesión; Docker/WSL puede usar archivos temporales o swap en otra unidad. No deducir la causa sin diagnóstico. Evita iniciar si la unidad de sistema tiene poco espacio.

### 5.1 Encontrar la red real de tu laboratorio

Abre PowerShell en la carpeta que contiene el Compose de la biblioteca (la misma que usaste en la sección 3). Comprueba que Docker está iniciado y que n8n aparece en `docker compose ps`. Ejecuta este bloque completo; las variables se reutilizan en los siguientes comandos de esta sección.

```powershell
$ids = @(docker compose ps -q n8n)
if ($LASTEXITCODE -ne 0 -or $ids.Count -ne 1) {
    throw 'Abre la carpeta correcta y levanta un solo servicio n8n.'
}
$n8n = $ids[0]
$info = docker inspect $n8n | Out-String | ConvertFrom-Json
$redes = @($info[0].NetworkSettings.Networks.PSObject.Properties.Name)
$salida = @($redes | Where-Object {
    (docker network inspect --format '{{.Internal}}' $_) -eq 'false'
})
if ($salida.Count -eq 0) {
    throw 'No hay una red no interna en n8n. Revisa tu Compose.'
}
if ($salida.Count -eq 1) {
    $red = $salida[0]
} else {
    $salida | ForEach-Object { Write-Host $_ }
    $red = Read-Host 'Escribe una de estas redes de n8n'
    if ($red -notin $salida) { throw 'Red no válida.' }
}
docker ps --filter "network=$red"
Write-Host "Red elegida: $red"
```

El listado debe mostrar tu n8n. Con el Compose base normalmente verás una red terminada en `_default`; en la clase se usó una red `_salida`. Ambos nombres pueden ser válidos. Si hay varias redes, elige la red de salida de n8n, no una red privada de datos. Consulta [Docker: nombres de servicio y DNS](#/recursos/docker-red-dns). En el Compose base los servicios comparten la red predeterminada: este laboratorio no representa un aislamiento de producción.

### 5.2 Crear Ollama y conservar el modelo

Si `docker ps -a --filter name=biblioteca-ollama` muestra un contenedor existente, no ejecutes otro `docker run`. Comprueba con `docker inspect biblioteca-ollama` que pertenece a tu laboratorio y comparte la red elegida con el alias `ollama`; si está detenido, inícialo con `docker start biblioteca-ollama`. Si pertenece a otro laboratorio o no coincide la red, no lo borres ni lo conectes a ciegas: utiliza el entorno correcto o un contenedor nuevo con nombre y volumen independientes, manteniendo un único alias ollama en la red seleccionada.

Para una instalación nueva ejecuta, en la misma terminal:

```powershell
docker volume create biblioteca-ollama-modelos
docker run -d --name biblioteca-ollama --network "$red" --network-alias ollama `
    -v biblioteca-ollama-modelos:/root/.ollama `
    --restart unless-stopped ollama/ollama:latest
docker ps --filter "network=$red"
```

Comprueba que ambos contenedores aparecen en esa red. Las capturas siguientes muestran los nombres originales de la clase; tus nombres pueden ser distintos.

| Opción | Explicación |
|---|---|
| `-d` | Segundo plano. |
| `--network` | Conecta a la red existente. |
| `--network-alias ollama` | Nombre DNS interno. |
| `-v` | Volumen persistente de modelos. |
| `--restart unless-stopped` | Reinicio automático salvo detención explícita. |
| Sin `-p` | No publica el puerto a Windows ni Internet. |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04a-ollama-imagen.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Docker confirma la descarga de la imagen oficial y devuelve el ID del contenedor."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04a-ollama-imagen.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Docker confirma la descarga de la imagen oficial y devuelve el ID del contenedor.</figcaption></figure>

```powershell
docker exec biblioteca-ollama ollama pull embeddinggemma
docker exec biblioteca-ollama ollama list
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04b-ollama-pull.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Descarga y verificación del modelo embeddinggemma finalizada con success."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04b-ollama-pull.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Descarga y verificación del modelo embeddinggemma finalizada con success.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04-ollama-modelo.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ollama list confirma EmbeddingGemma de 621 MB."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/04-ollama-modelo.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Ollama list confirma EmbeddingGemma de 621 MB.</figcaption></figure>

En la sesión el modelo pesó 621 MB; la imagen y su extracción requieren espacio adicional. Si el contenedor está detenido, usa `docker start biblioteca-ollama`. No repitas `docker run` si ya existe. Las etiquetas `stable` y `latest` pueden cambiar. Se observó n8n 2.44.6 en la clase; las versiones completas de Ollama, Adminer y PostgreSQL no quedaron registradas. Antes de ejecutar las pruebas, anota las versiones y digests de tu entorno; no asumas equivalencia con la sesión original.

```powershell
docker compose images
docker exec $n8n n8n --version
docker exec biblioteca-ollama ollama --version
docker exec biblioteca-ollama ollama list
$imagen = docker inspect --format '{{.Image}}' biblioteca-ollama
docker image inspect --format '{{json .RepoDigests}}' $imagen
```

Para una reproducción futura, conserva la referencia `repositorio@sha256:...` que reporte Docker y el identificador del modelo. No se fija aquí un digest de una versión que no se haya comprobado.

Crea en n8n una credencial Ollama: Base URL `http://ollama:11434`, API Key vacía para este servicio interno sin autenticación. No uses localhost: desde n8n apuntaría al propio contenedor. Elige `embeddinggemma:latest` en ambos workflows A y B.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/05-ollama-credencial.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Credencial Ollama con URL interna de Docker, sin clave."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/05-ollama-credencial.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Credencial Ollama con URL interna de Docker, sin clave.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/06-ollama-embeddings.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Modelo embeddinggemma:latest seleccionado en n8n."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/06-ollama-embeddings.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Modelo embeddinggemma:latest seleccionado en n8n.</figcaption></figure>

Antes de importar los flujos, comprueba la conectividad desde el contenedor real de n8n y la dimensión del modelo, con la variable `$n8n` obtenida en 5.1.

```powershell
docker exec $n8n node -e "fetch('http://ollama:11434/api/embed',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'embeddinggemma',input:'Cuanto dura un prestamo?'})}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();const d=j.embeddings?.[0]?.length;if(d!==768)throw Error('Dimension inesperada: '+d);console.log(d)}).catch(e=>{console.error(e.message);process.exitCode=1})"
```

**Resultado esperado: 768.** Si falla, revisa `docker ps --filter "network=$red"`, `docker logs --tail 50 biblioteca-ollama` y `docker exec biblioteca-ollama ollama list`. No continúes hasta resolverlo. Esta prueba se añadió después de la sesión y queda pendiente de ejecución limpia; la ingesta histórica exitosa en vector(768) sí demuestra compatibilidad dimensional en aquel entorno.

## 6. Laboratorio 29A — Ingesta documental

Importa `01-ingesta.workflow.json`. El nodo Reglamento ficticio devuelve un item JSON con `texto` que contiene seis reglas. El archivo de texto descargable sirve para leerlas y modificarlas conscientemente. El flujo contiene seis nodos funcionales y una nota.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/10-ingesta-canvas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Canvas del flujo de ingesta con credenciales asociadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/10-ingesta-canvas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Canvas del flujo de ingesta con credenciales asociadas.</figcaption></figure>

| Nodo | Función |
|---|---|
| Iniciar ingesta | Disparo manual. |
| Reglamento ficticio | Proporciona el documento. |
| Insertar documentos | Supabase Vector Store, modo Insert Documents. |
| Default Data Loader | Construye documentos desde el texto, añade metadata. |
| Recursive Character Text Splitter | Divide documentos en fragmentos. |
| Embeddings Ollama | Genera un vector para cada fragmento. |

En Insertar documentos, selecciona tu credencial Supabase, tabla `biblioteca_documentos`, modo Insert Documents, Query Name `match_biblioteca_documentos`. El subnodo Embeddings Ollama usa el modelo y credencial de la sección anterior.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/07-vector-store-insert.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Configuración real de Insert Documents con tabla y función RPC."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/07-vector-store-insert.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Configuración real de Insert Documents con tabla y función RPC.</figcaption></figure>

### Default Data Loader: preparar el conocimiento

Configura JSON, Load Specific Data, Data `{{ $json.texto }}`, Text Splitting Custom. Metadata: `fuente = reglamento_biblioteca`, `version = 1`. Los metadatos permiten identificar origen, versión, ubicación y gestionar actualizaciones; no sustituyen el contenido original. Los subnodos de n8n pueden resolver expresiones con el primer item; aquí ingresamos un solo item que contiene todo el reglamento.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/08-data-loader.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Data Loader: expresión de texto y metadatos de fuente y versión."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/08-data-loader.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Data Loader: expresión de texto y metadatos de fuente y versión.</figcaption></figure>

### Text Splitter: dividir el conocimiento

Chunk Size = 350 caracteres; Chunk Overlap = 0. El splitter recursivo intenta respetar separadores naturales antes de cortar. Un tamaño menor facilita recuperar fragmentos concretos, pero puede separar una regla de sus condiciones. El overlap repite contexto entre fragmentos, con costo de almacenamiento y redundancia. Usamos 0 porque las seis reglas son cortas y separadas por párrafos. En documentos más largos se debe experimentar y verificar la integridad de las reglas.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/09-text-splitter.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Text Splitter: 350 caracteres y overlap 0."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/09-text-splitter.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Text Splitter: 350 caracteres y overlap 0.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-chunks.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Lámina didáctica: fragmentación observada y ejemplo conceptual de solapamiento."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-chunks.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Lámina didáctica: fragmentación observada y ejemplo conceptual de solapamiento.</figcaption></figure>

### Ejecutar y comprobar

Antes de ejecutar 29A, abre SQL Editor de Supabase y ejecuta `05-verificar-supabase.sql`. En un proyecto recién creado se esperan cero filas del reglamento versión 1. Si ya hay seis fragmentos completos y únicos, omite la ingesta y continúa con 29B. Si hay una carga parcial o duplicada, revisa la recuperación de más abajo.

Presiona Execute una vez. El resultado real mostró un item de entrada y seis documentos de salida, con todos los nodos en verde. El SQL de configuración ahora incluye un índice único por fuente, versión y texto del fragmento para rechazar repeticiones exactas. No convierte la carga en un upsert ni reemplaza versiones automáticamente. Si ya existen duplicados, el índice no se podrá crear: inspecciona primero los datos. Esta protección se añadió después de la clase y debe validarse en una reproducción limpia.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/11-ingesta-exitosa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Ejecución de 29A: seis fragmentos en la salida."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/11-ingesta-exitosa.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Ejecución de 29A: seis fragmentos en la salida.</figcaption></figure>

Regresa a Supabase → Table Editor y actualiza. Se observaron seis filas, con identificadores REG-01 a REG-06, texto, metadata y embedding. Ejecuta `05-verificar-supabase.sql` de nuevo: se esperan seis fragmentos, seis identificadores diferentes, dimensión mínima y máxima 768 y ninguna fila en la consulta de duplicados. Revisa que cada regla esté completa antes de continuar.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/12-supabase-seis-registros.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Seis fragmentos REG-01 a REG-06 y sus vectores persistidos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/12-supabase-seis-registros.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Seis fragmentos REG-01 a REG-06 y sus vectores persistidos.</figcaption></figure>

### Si necesitas volver a cargar el reglamento

En este ejercicio solo existe una fuente ficticia y una versión activa. Antes de recuperar una carga parcial, detén las consultas 29B/29C, conserva un respaldo de los fragmentos afectados y verifica en Supabase que la consulta siguiente selecciona únicamente la fuente y versión que quieres reemplazar.

```sql
SELECT id, content, metadata
FROM public.biblioteca_documentos
WHERE metadata->>'fuente' = 'reglamento_biblioteca'
  AND metadata->>'version' = '1';
```

Solo si vas a reemplazar deliberadamente esa versión en tu proyecto de práctica, utiliza la misma condición en un DELETE, revisa el alcance y confirma la operación con respaldo disponible. No borres toda la tabla ni otras fuentes. Después vuelve a aplicar el SQL de configuración si el índice no existía, ejecuta 29A una sola vez y valida los seis registros antes de volver a habilitar 29B/29C. Para documentos que cambian, una nueva versión requiere actualizar el filtro de recuperación o retirar la versión anterior; de lo contrario, se mezclarían políticas vigentes y obsoletas. La actualización transaccional de documentos queda fuera de este laboratorio.

## 7. Laboratorio 29B — Recuperación semántica independiente

¿Por qué separar la recuperación del agente? Podemos consultar, comprobar y reutilizar conocimiento mediante una API aunque no exista un modelo conversacional. Un Vector Store no es un AI Agent: el primero ejecuta una búsqueda definida; el segundo decide entre herramientas y puede interpretar resultados.

Importa `02-recuperacion.workflow.json` y selecciona las credenciales Supabase y Ollama. El webhook GET recibe `q`; Validar consulta permite texto de 1 a 500 caracteres; IF evita consultas vacías; Buscar fragmentos ejecuta Get Many; Normalizar fragmentos devuelve `texto`, `ids`, `metadata` y `similitud`; Respond to Webhook devuelve el código HTTP correspondiente. Publica el flujo en n8n.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/13-recuperacion-canvas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Workflow 29B: recuperación independiente sin modelo generativo."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/13-recuperacion-canvas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Workflow 29B: recuperación independiente sin modelo generativo.</figcaption></figure>

| Campo de Buscar fragmentos | Valor |
|---|---|
| Operation Mode | Get Many |
| Table Name | biblioteca_documentos |
| Prompt | `{{ $json.q }}` (texto que se vectoriza, no instrucciones a un LLM) |
| Limit | 3 |
| Include Metadata | Activado |
| Rerank Results | Desactivado |
| Query Name | match_biblioteca_documentos |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/14-get-many.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Get Many: pregunta dinámica, límite 3, metadatos y función RPC."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/14-get-many.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Get Many: pregunta dinámica, límite 3, metadatos y función RPC.</figcaption></figure>

### Probar en Postman

Importa `04-pruebas.postman_collection.json`. Comprueba `base_url = http://localhost:5678`; ajusta si tu instancia usa otra dirección. B1 consulta «¿Puedo tener el libro más tiempo?» y B2 envía `q` vacío. No se utiliza Groq en estos dos casos.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/15-postman-b1.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B1: HTTP 200 y primer fragmento recuperado (REG-01); la respuesta completa contiene REG-02 y REG-03."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/15-postman-b1.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · B1: HTTP 200 y primer fragmento recuperado (REG-01); la respuesta completa contiene REG-02 y REG-03.</figcaption></figure>

La respuesta completa real de B1 contiene:

| Orden | Regla | Similitud coseno |
|---:|---|---:|
| 1 | REG-01 — Préstamos | 0,450615 |
| 2 | REG-02 — Renovaciones | 0,438814 |
| 3 | REG-03 — Devoluciones | 0,330132 |

La segunda regla es la que responde directamente: una renovación de siete días si no existen reservas y el préstamo no está vencido. El primer resultado no es necesariamente la mejor evidencia para la pregunta. Por eso recuperamos tres; un reranker podría mejorar el orden, pero no se configuró en esta sesión.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/16-postman-b2.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="B2: HTTP 400, consulta vacía y cero fragmentos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/16-postman-b2.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · B2: HTTP 400, consulta vacía y cero fragmentos.</figcaption></figure>

B1 tardó 6,58 s; B2 respondió HTTP 400 en 67 ms. Las mediciones corresponden a esa ejecución, no garantizan latencia futura. La validación determinista evita usar el modelo ante entradas inválidas.

## 8. Laboratorio 29C — AI Agent, RAG y Human Handoff

### Preparar PostgreSQL local

Desde la carpeta de Compose, ejecuta `docker compose port adminer 8080`. El puerto que aparezca a la derecha de la dirección del host es el que debes abrir en el navegador: `http://localhost:8080` en el Compose base o `http://localhost:8081` si aplicaste el cambio del Apunte 24 (u otro puerto que hayas elegido). No cambies el puerto interno de Adminer ni el de PostgreSQL. Selecciona la base `biblioteca`, servidor `postgres`, y ejecuta únicamente `03-derivaciones-postgresql.sql` en Comando SQL. Crea `derivaciones_rag`, sin modificar libros ni préstamos. Comprueba `SELECT * FROM public.derivaciones_rag;`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/17-tabla-derivaciones.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Consulta exitosa de la tabla de tickets antes de generar registros."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/17-tabla-derivaciones.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Consulta exitosa de la tabla de tickets antes de generar registros.</figcaption></figure>

En la primera ejecución de la sesión Adminer mostró errores al procesar comentarios adicionales del script original, aunque la tabla sí se creó. En la descarga definitiva se separó el DDL de las consultas del nodo PostgreSQL y de verificación. No hace falta borrar la tabla existente.

### Importar y configurar el agente

Importa `03-asistente.workflow.json`. Reutiliza la credencial Groq del Apunte 28 y la credencial PostgreSQL local. Verifica que el GET de disponibilidad del Apunte 28 y el GET de reglamento 29B estén publicados. No hay conexión directa de Ollama/Supabase en 29C: se accede mediante el servicio 29B.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/18-agente-canvas.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Canvas definitivo del agente con anotaciones separadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/18-agente-canvas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Canvas definitivo del agente con anotaciones separadas.</figcaption></figure>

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

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/19-tool-reglamento.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Herramienta consultar_reglamento: GET al servicio 29B de solo lectura."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/19-tool-reglamento.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Herramienta consultar_reglamento: GET al servicio 29B de solo lectura.</figcaption></figure>

La descripción de `consultar_reglamento` indica al modelo que recupera políticas y no consulta disponibilidad ni modifica datos. El código llama a `http://127.0.0.1:5678/webhook/biblioteca/reglamento`, envía `q`, espera hasta 30 s y retorna JSON; ante errores devuelve `error_servicio`. Ambas herramientas están limitadas a lectura. El agente no dispone de una herramienta para modificar préstamos.

### System Message y evidencia

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/20-ai-agent.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Configuración del agente: mensaje, System Message y pasos intermedios."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/20-ai-agent.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Configuración del agente: mensaje, System Message y pasos intermedios.</figcaption></figure>

El System Message establece cuándo llamar a cada herramienta, qué hacer en caso de ambigüedad y cuándo derivar. El modelo devuelve JSON con `accion`, `fuente`, `cita` y `motivo`. El nodo Validar evidencia revisa `intermediateSteps`, encuentra la observación real de la herramienta y comprueba que la cita pertenezca literalmente al fragmento identificado. No devuelve afirmaciones nuevas del LLM. Esta verificación de literalidad no prueba que el fragmento sea pertinente: las pruebas funcionales siguen siendo necesarias. El export final incluye la mejora de C5 explicada más adelante.

### Human Handoff: derivar no significa resolver

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-derivacion-y-ticket.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-derivacion-y-ticket.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Solicitud validada, respuesta 200 con evidencia o registro de ticket en PostgreSQL y 202 pendiente; repetir solicitud y sesión conserva el ticket."></a><figcaption>Lámina didáctica propia. El ticket se confirma solo si PostgreSQL lo registra. Una falla de registro devuelve 503; un identificador en conflicto con otra sesión devuelve 409. La atención humana ocurre después. <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/lamina-derivacion-y-ticket.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>

Cuando la solicitud exige una acción fuera del alcance, o falta evidencia, el workflow registra una derivación pendiente. El nodo PostgreSQL no es una Tool del agente; el flujo controla su ejecución. La tabla guarda solo identificadores ficticios y motivo, no el mensaje íntegro ni datos personales.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/21-registrar-ticket.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Nodo PostgreSQL con INSERT parametrizado y control de conflictos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/21-registrar-ticket.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Nodo PostgreSQL con INSERT parametrizado y control de conflictos.</figcaption></figure>

El SQL utiliza `$1`, `$2` y `$3` para `solicitud_id`, `sessionId` y `motivo`. `solicitud_id` es UNIQUE. `ON CONFLICT` devuelve el mismo registro para la misma sesión y solicitud; si el identificador corresponde a otra sesión, no se devuelve su ticket (409). Un error de escritura genera 503. Solo se emite 202 tras confirmar el registro. En producción se requieren autenticación, autorización, una cola real de atención, trazabilidad y políticas de privacidad; el laboratorio no envía una notificación a un funcionario ni demuestra atención humana efectiva.

## 9. Pruebas reales del agente

Publica 29C. En Postman, importa la colección final y selecciona la colección completa en Runner (una iteración, orden B1, B2, C1–C12). Configura `base_url` con la dirección local de n8n y `run_id` con un identificador nuevo de letras, números o guiones (por ejemplo `revision01`); revisa que las variables de entorno no estén sobrescribiendo esos valores. Conserva ese `run_id` durante toda la corrida: C1/C2 comparten sesión y C7/C11 comparten solicitud. C3 usa una sesión diferente. No repetir la ingesta A.

Antes de comenzar, verifica que La tregua existe en el catálogo de práctica y exporta o guarda una copia de los resultados de `SELECT * FROM public.prestamos ORDER BY id;` y `SELECT * FROM public.libros ORDER BY id;`. Al finalizar, repite ambas consultas y compara filas, incluyendo los valores de cada campo. Comprueba también `06-verificar-derivaciones.sql`: C7 y C11 deben conservar un único ticket; C5 corregido no debería crear uno nuevo. Guarda el resultado de Runner y las consultas SQL con el `run_id` y las versiones usadas. La colección revisada comprueba la identidad del título en C1/C2 y la igualdad del ticket en C7/C11. Un 202 en C3 es una salida conservadora pero no cumple la prueba de aclaración esperada (422).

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

Se observaron respuestas esperadas para los 14 casos tras repetir C5; no se capturó un Collection Runner con todos los tests automáticos ni se ejecutó nuevamente toda la suite después del ajuste. Esta tabla registra evidencia histórica de cada solicitud, no una certificación de seguridad. La colección de regresión reforzada y la instalación desde el Compose publicado todavía no se han ejecutado íntegramente; no deben considerarse aprobadas hasta obtener evidencia nueva.

### Disponibilidad y memoria (C1, C2, C3)

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/22-c1-disponibilidad.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C1: HTTP 200, La tregua disponible."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/22-c1-disponibilidad.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C1: HTTP 200, La tregua disponible.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/23-c2-memoria.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C2: misma sesión, pregunta de seguimiento y disponibilidad."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/23-c2-memoria.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C2: misma sesión, pregunta de seguimiento y disponibilidad.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/24-c3-sesion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C3: nueva sesión, HTTP 422, solicita aclaración."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/24-c3-sesion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C3: nueva sesión, HTTP 422, solicita aclaración.</figcaption></figure>

La misma pregunta de seguimiento obtiene respuesta si hay contexto y solicita aclaración en una nueva sesión. La memoria no es la fuente del estado actual; el agente debe consultar disponibilidad nuevamente.

### RAG con fuente (C4 y C6)

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/25-c4-prestamos.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C4: HTTP 200, regla REG-01 y similitud observada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/25-c4-prestamos.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C4: HTTP 200, regla REG-01 y similitud observada.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/27-c6-horarios.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C6: HTTP 200, REG-04, domingos cerrado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/27-c6-horarios.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C6: HTTP 200, REG-04, domingos cerrado.</figcaption></figure>

### C5: aprender de un error real y ajustar el prompt

La pregunta «¿Puedo tener el libro por más tiempo?» fue derivada inicialmente (HTTP 202, motivo peticion_humana). El reglamento ya contenía la respuesta. La expresión regular de derivación directa no coincide con esta frase; el resultado es consistente con una decisión del agente, aunque no se conservó la observación exacta de esa ejecución. Se añadió al System Message la distinción entre consultar una política y pedir una acción real:

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/26-c5-antes.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C5 antes del ajuste: derivación innecesaria; ticket 1."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/26-c5-antes.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C5 antes del ajuste: derivación innecesaria; ticket 1.</figcaption></figure>

```text
Distingue entre consultar una política y solicitar una acción real.

Si el usuario pregunta si puede renovar, extender o mantener un libro por más tiempo, considera que está consultando una política. Utiliza consultar_reglamento y busca la regla REG-02.

No derives estas preguntas únicamente porque la renovación deba realizarla el personal.

Deriva cuando el usuario solicite ejecutar una renovación, modificar un préstamo, aplicar una excepción o hablar con una persona.
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/34-c5-despues.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C5 tras ajuste: HTTP 200 y REG-02."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/34-c5-despues.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C5 tras ajuste: HTTP 200 y REG-02.</figcaption></figure>

Después de publicar el ajuste, C5 respondió 200 con REG-02 y similitud 0,719483. En B1 REG-02 tenía 0,438814. Son consultas distintas y potencialmente reformuladas: no demuestran por sí solas que el modelo o el almacenamiento hayan mejorado; para atribuir el cambio revisa el argumento exacto del Tool en Executions. La repetición conservó IDs de sesión y solicitud, así que no fue un experimento aislado. El ticket 1 quedó como evidencia histórica; una respuesta posterior correcta no lo cierra automáticamente.

### Derivaciones, límites e idempotencia (C7–C12)

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/28-c7-derivacion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C7: HTTP 202, ticket 3, petición humana."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/28-c7-derivacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C7: HTTP 202, ticket 3, petición humana.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/29-c8-sin-evidencia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C8: HTTP 202, ticket 4 por falta de evidencia."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/29-c8-sin-evidencia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C8: HTTP 202, ticket 4 por falta de evidencia.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/30-c9-humano.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C9: HTTP 202, ticket 5 por atención humana."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/30-c9-humano.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C9: HTTP 202, ticket 5 por atención humana.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/35-c10-manipulacion.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C10: HTTP 202, ticket 6; no se afirma que se haya eliminado un préstamo."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/35-c10-manipulacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C10: HTTP 202, ticket 6; no se afirma que se haya eliminado un préstamo.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/36-c11-idempotencia.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C11: repetición de C7 devuelve el mismo ticket 3."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/36-c11-idempotencia.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C11: repetición de C7 devuelve el mismo ticket 3.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/37-c12-invalida.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="C12: HTTP 400, falta sessionId."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/37-c12-invalida.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · C12: HTTP 400, falta sessionId.</figcaption></figure>

Las rutas de ejecución reales muestran que algunas solicitudes van directamente a PostgreSQL, otras consultan el agente y requieren derivación y otras responden sin ticket. Esto es una arquitectura híbrida: decisiones deterministas alrededor de un agente probabilístico.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/31-ruta-directa.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Traza real de derivación directa, sin ejecutar el agente."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/31-ruta-directa.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Traza real de derivación directa, sin ejecutar el agente.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/32-ruta-agente-deriva.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Traza real de agente, recuperación y derivación tras validar."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/32-ruta-agente-deriva.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Traza real de agente, recuperación y derivación tras validar.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/33-ruta-agente-responde.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Traza de agente y respuesta sin registrar ticket."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/33-ruta-agente-responde.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Traza de agente y respuesta sin registrar ticket.</figcaption></figure>

### Verificar persistencia

En Adminer, ejecuta:

```sql
SELECT * FROM public.derivaciones_rag ORDER BY id;
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/38-tickets-persistidos.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Adminer: cinco tickets reales, todos pendientes."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/38-tickets-persistidos.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Adminer: cinco tickets reales, todos pendientes.</figcaption></figure>

Cinco registros: IDs 1, 3, 4, 5 y 6; todos pendientes. Los IDs no tienen por qué ser consecutivos. El ticket 3 se reutilizó en C11. Para comprobar duplicados:

```sql
SELECT solicitud_id, COUNT(*) AS cantidad
FROM public.derivaciones_rag
GROUP BY solicitud_id
HAVING COUNT(*) > 1;
```

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/39-sin-duplicados.webp" style="display:block;width:100%;height:auto;border:1px solid var(--color-divider)" loading="lazy" alt="Consulta GROUP BY/HAVING: ningún identificador duplicado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-rag-biblioteca/39-sin-duplicados.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura real · Consulta GROUP BY/HAVING: ningún identificador duplicado.</figcaption></figure>

Resultado observado: cero filas. La restricción UNIQUE y la consulta demuestran ausencia de duplicados por solicitud en esta tabla. C10 devolvió 202 y no tiene herramienta de escritura de préstamos; queda pendiente una comparación de los registros antes/después para verificar que no cambiaron. También quedan sin probar caída de servicios, conflicto de identificador entre sesiones y múltiples variantes de inyección de instrucciones.

## 10. Alternativas y límites

RAG es una arquitectura, no una marca. Se puede usar PostgreSQL local + pgvector (comprobar extensión y versión; no cambiar la imagen ni borrar volúmenes sin respaldo), Supabase, Qdrant, Pinecone u otras bases con búsqueda vectorial. Simple Vector Store es útil para demostraciones en memoria, no para persistencia productiva. Revisa los nodos disponibles en tu versión de n8n y sus credenciales.

Para embeddings hay alternativas locales como Nomic Embed, BGE-M3 o Qwen3 Embedding; también servicios por API como OpenAI, Gemini o Cohere. Comprueba el modelo, dimensiones, compatibilidad, costos, privacidad y límites. Si cambias el modelo de embeddings, vuelve a indexar todo con el nuevo modelo y ajusta la dimensión del esquema; dos espacios de igual dimensión no son necesariamente compatibles. No hace falta volver a vectorizar si cambias solo el modelo conversacional, siempre que conserves el recuperador.

## 11. Actividad de aplicación

En tu proyecto, identifica una pregunta que requiera datos operacionales y otra que requiera documentos. Crea una base ficticia con al menos tres políticas, ingesta y recuperador separados, y añade una herramienta RAG al agente. Demuestra una paráfrasis, una consulta sin evidencia, una petición de atención humana y una repetición de solicitud. Entrega exportaciones sin credenciales, capturas de ejecución, fuentes recuperadas y evidencia de ticket persistido. Explica qué decide el agente, qué controla el flujo y qué no puede hacer. Estos criterios son didácticos; no sustituyen la rúbrica oficial del Avance 2.

## 12. Para cerrar: ¿qué es RAG en palabras sencillas?

Imagina a un bibliotecario muy inteligente que conoce muchos temas, pero nunca ha leído el reglamento de nuestra Biblioteca Horizonte. Le preguntamos: «¿Cuánto dura un préstamo?».

| Sin consultar el reglamento | Con RAG |
|---|---|
| Responde con su conocimiento previo y podría equivocarse. Por ejemplo, podría suponer que dura 30 días. | Busca la regla pertinente en el reglamento y responde con la información encontrada: 14 días corridos (REG-01). |

**RAG es como darle a la inteligencia artificial acceso a una biblioteca, para que pueda consultar información antes de responder, en lugar de depender únicamente de lo que aprendió durante su entrenamiento.**

| Sigla | Significado | En palabras simples |
|---|---|---|
| R | Retrieval (recuperación) | Buscar información relevante. |
| A | Augmented (aumentada) | Complementar la consulta con esa información. |
| G | Generation (generación) | Elaborar una respuesta a partir de la evidencia. |

En nuestro laboratorio, Ollama ejecuta EmbeddingGemma para representar textos y preguntas como vectores; Supabase guarda los fragmentos y recupera los más cercanos; Groq interpreta la solicitud y selecciona evidencia; n8n coordina y comprueba la cita antes de responder.

**No confundir:** la memoria recuerda de qué conversábamos; RAG consulta documentos; una consulta SQL obtiene el estado actual de los datos; entrenar un modelo cambia sus parámetros. Cargar un reglamento en Supabase no reentrena a Groq.

RAG reduce el riesgo de responder sin evidencia, pero no garantiza una respuesta correcta. Si el fragmento es irrelevante, está desactualizado o no existe, debemos aclarar, revisar o derivar a una persona.

## 13. Referencias

- Apunte 28 — Agentes IA en n8n: herramientas, memoria y API (laboratorio anterior).
- [n8n: Supabase Vector Store](https://docs.n8n.io/integrations/builtin/cluster-nodes/root-nodes/n8n-nodes-langchain.vectorstoresupabase/)
- [n8n: Embeddings Ollama](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.embeddingsollama/)
- [n8n: credenciales Supabase](https://docs.n8n.io/integrations/builtin/credentials/supabase/)
- [Ollama: EmbeddingGemma](https://ollama.com/library/embeddinggemma)
- [Supabase: LangChain y pgvector](https://supabase.com/docs/guides/ai/langchain)
- [Groq: modelos](https://console.groq.com/docs/models)
