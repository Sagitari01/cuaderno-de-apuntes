# n8n y Docker: logs, diagnóstico y recuperación de workflows

**Semana 4 · Apunte 26 · Biblioteca · 4 de diciembre de 2026**

> Práctica ejecutada el 4 de diciembre de 2026 en Biblioteca. Las capturas documentan el estado inicial, la falla controlada y la restauración exitosa. Los ejemplos adicionales que no se ejecutaron se identifican como propuestas.

## 1. El problema: un sistema que ayer funcionaba hoy falla

Un cliente solicita los libros de Biblioteca y la automatización no responde como esperábamos. Reiniciar todo al azar puede ocultar la causa. Primero necesitamos distinguir si el fallo ocurre en la infraestructura, la ejecución de n8n, la conexión a PostgreSQL o la lógica del workflow.

Al terminar podrás leer logs, relacionar un error con su origen, exportar un workflow y recuperar una copia funcional sin modificar los datos de negocio.

Requisitos: proyecto Biblioteca de los apuntes 20 y 24, Docker Desktop, n8n y una credencial PostgreSQL existente. Conserva el proyecto original y sus volúmenes.

## 2. Tres lugares para investigar

| Lugar | Qué observamos | Ejemplo |
|---|---|---|
| Cliente (Postman) | Código HTTP, respuesta y tiempo | 500, 404, timeout |
| n8n → Executions | Ejecución, nodo, entradas, salidas y error | Una consulta SQL falló |
| Docker / PostgreSQL | Registros del proceso y estado de infraestructura | ERROR: relation does not exist |

Una respuesta HTTP 500 es un síntoma, no una explicación. Un contenedor running indica que su proceso está ejecutándose; no demuestra que todas las operaciones funcionen.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-capas.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Capas de diagnóstico: cliente, ejecución, nodo y servidor de base de datos."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-capas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Capas de diagnóstico: cliente, ejecución, nodo y servidor de base de datos.</figcaption></figure>

## 3. Qué es un log y cómo interpretarlo

Un log es un registro que emite una aplicación o servicio. Puede incluir fecha, nivel, componente y mensaje. No todas las aplicaciones utilizan el mismo formato.

Registro real observado durante la práctica:

```text
postgres-1 | 2026-12-04 13:29:42.956 UTC [1249] ERROR: relation "libros_demo_inexistente" does not exist at character 31
```

| Fragmento | Significado |
|---|---|
| postgres-1 | Prefijo de Compose que identifica el contenedor |
| 2026-12-04 13:29:42.956 UTC | Fecha y hora del registro |
| [1249] | Identificador del proceso PostgreSQL en este ejemplo |
| ERROR | Nivel del mensaje |
| relation ... does not exist | La consulta referencia un objeto que no existe o no se encuentra en el esquema de búsqueda |

| Nivel habitual | Utilidad |
|---|---|
| debug | Detalle técnico para investigar |
| info | Eventos normales de funcionamiento |
| warn | Advertencia que merece revisión |
| error | Error de una operación o componente |

Los logs pueden incluir datos de solicitudes, SQL o información sensible. No publiques registros completos sin revisarlos.

En este caso, el proceso 1249 registró el error y la sentencia SQL a las 13:29:42 UTC. `character 31` indica la posición dentro de la consulta. El servidor estaba en ejecución: la falla no era una caída de Docker.


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/09-detalle-log.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Detalle ampliado: PostgreSQL registra ERROR y STATEMENT con la misma hora."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/09-detalle-log.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Detalle ampliado: PostgreSQL registra ERROR y STATEMENT con la misma hora.</figcaption></figure>

## 4. Docker Desktop y terminal

En Docker Desktop selecciona el proyecto Biblioteca, abre el contenedor correspondiente y revisa Logs. Según la versión también encontrarás una vista global de registros.


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/01-contenedores.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 01. Proyecto biblioteca-lab con sus contenedores en ejecución."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/01-contenedores.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 01. Proyecto biblioteca-lab con sus contenedores en ejecución.</figcaption></figure>

Desde la carpeta donde está el Compose:

```cmd
docker compose ps -a
docker compose logs --tail 50 postgres
docker compose logs --tail 50 n8n
docker compose logs --since 10m --timestamps postgres n8n
docker compose logs -f postgres
```

| Parte | Qué hace |
|---|---|
| compose | Trabaja con el proyecto definido por el YAML |
| ps -a | Muestra también contenedores detenidos |
| logs | Lee la salida registrada de los servicios |
| --tail 50 | Últimas 50 líneas de cada contenedor seleccionado |
| --since 10m | Registros emitidos durante los últimos diez minutos |
| --timestamps | Añade marcas de tiempo del sistema de registro |
| -f | Sigue los nuevos mensajes en directo |
| postgres / n8n | Nombre del servicio dentro de services |

Ctrl+C termina la visualización de logs en seguimiento; no detiene el contenedor. La disponibilidad del historial depende del controlador de logs y su rotación.

### Configurar el detalle de n8n

Fragmento para integrar en el servicio n8n del Compose existente (no sustituir todo el archivo):

```yaml
services:
  n8n:
    environment:
      N8N_LOG_LEVEL: debug
      N8N_LOG_OUTPUT: console
```

Las dos variables pertenecen a la aplicación n8n, no son nombres inventados por Docker. console dirige los registros a la salida del proceso que Docker puede recoger. info es el nivel predeterminado de n8n; debug añade detalle y puede aumentar el volumen de registros. Si modificas el YAML, valida con docker compose config --quiet y aplica con docker compose up -d --pull never n8n. Al finalizar vuelve a info. Esta configuración es opcional: la práctica principal no requiere recrear n8n.

## 5. Diagnóstico antes de cambiar cosas

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/metodo-de-diagnostico.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/metodo-de-diagnostico.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Método de diagnóstico: reproducir, revisar HTTP en Postman, ejecución de n8n y logs de Docker, realizar un cambio y repetir."></a><figcaption>Lámina didáctica propia. Registra la evidencia antes y después. La flecha de retorno significa repetir la misma entrada para comprobar el efecto del cambio. <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/metodo-de-diagnostico.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>

| Síntoma | Comprobar primero | Posible causa |
|---|---|---|
| Contenedor no inicia | ps -a, logs | Variable inválida, error de arranque |
| Puerto ocupado | Puertos publicados y proceso local | Otra aplicación escucha en el puerto |
| Webhook 404 | Método, URL de prueba/producción y publicación | Ruta incorrecta o workflow no publicado |
| ECONNREFUSED | Estado de postgres y puerto | Servicio detenido o puerto incorrecto |
| Error de autenticación | Credencial, usuario, base y permisos | Configuración incorrecta |
| relation does not exist | Consulta, tabla, esquema y base | Nombre mal escrito o esquema distinto |
| 429 | Respuesta del proveedor y límites | Cuota o frecuencia excedida |

Método: reproducir → identificar hora y servicio → observar evidencia → plantear causa → cambiar una sola cosa → repetir la misma prueba → registrar el resultado.

## 6. Respaldo: qué se guarda realmente

| Elemento | Método | Qué NO garantiza |
|---|---|---|
| Workflow | Descargar JSON desde n8n | Credenciales utilizables, ejecuciones o datos PostgreSQL |
| Credenciales | Respaldo administrativo protegido | Recuperación sin la clave de cifrado correspondiente |
| SQLite y configuración n8n | Respaldo consistente del volumen n8ndata y clave | Datos de libros y préstamos |
| PostgreSQL de negocio | Respaldo lógico con pg_dump y restauración probada | Workflows y credenciales n8n |
| Compose y .env | Copias protegidas, plantilla sin secretos | Datos almacenados en volúmenes |

No confundas persistencia con respaldo: un volumen conserva datos cuando se recrea el contenedor, pero no es por sí mismo una segunda copia. La eliminación del volumen o un fallo del disco puede afectar los datos. No copies una base SQLite activa de forma parcial ni ejecutes down -v. Para recuperación integral, conserva versión, configuración, datos, claves y una prueba de restauración en un entorno separado.

Los JSON de workflows pueden contener nombres/IDs de credenciales y valores sensibles configurados directamente en nodos. Revísalos antes de compartirlos. No exportes credenciales descifradas para esta actividad.

### Qué recupera cada respaldo

| Respaldo | Qué permite recuperar | Qué no recupera por sí solo |
|---|---|---|
| JSON del workflow | Nodos y conexiones. | Credenciales secretas ni datos externos. |
| Credenciales y clave de cifrado | Conexiones si la restauración y las claves son compatibles. | Datos de negocio. |
| Volumen de n8n | Datos persistidos en esa instalación. | Base de negocio de otro volumen. |
| Respaldo PostgreSQL | Tablas y datos respaldados. | Workflows guardados en otra base o volumen. |

Antes de intervenir registra entrada, hora, respuesta de Postman, ejecución de n8n y log del servicio. Cambia una sola cosa y repite exactamente la misma entrada.

## 7. Laboratorio: diagnóstico y restauración sin modificar el CRUD


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-recuperacion.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Ciclo completo: verificar, exportar, provocar una falla, diagnosticar, restaurar y comprobar."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/diagrama-recuperacion.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Ciclo completo: verificar, exportar, provocar una falla, diagnosticar, restaurar y comprobar.</figcaption></figure>

**Archivo importable:** [biblioteca-diagnostico.workflow.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-logs-recuperacion/biblioteca-diagnostico.workflow.json). Importa sobre un lienzo vacío, asigna tu credencial de PostgreSQL y ejecuta manualmente. El archivo distribuido no incluye credenciales ni datos de ejecución.


Crea un workflow independiente, no publicado, llamado Biblioteca - Diagnostico. Usa Manual Trigger → Postgres (Execute Query). Selecciona la credencial PostgreSQL existente de Biblioteca; no la edites.

### Paso A. Establecer una línea base

```sql
SELECT id, titulo, autor
FROM libros
ORDER BY id;
```

Ejecuta manualmente. Registra la cantidad de filas y el resultado. Los tres libros del laboratorio anterior son una referencia, no un requisito si tu catálogo cambió.


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/02-workflow-inicial.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 02. Manual Trigger y PostgreSQL ejecutados; la consulta devuelve tres items."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/02-workflow-inicial.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 02. Manual Trigger y PostgreSQL ejecutados; la consulta devuelve tres items.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/03-consulta-inicial.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 03. Consulta original y los tres libros: El principito, La tregua y Sub terra."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/03-consulta-inicial.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 03. Consulta original y los tres libros: El principito, La tregua y Sub terra.</figcaption></figure>

### Paso B. Exportar el respaldo

Guarda el workflow y abre el menú de tres puntos del editor. Selecciona **Export JSON** (en versiones anteriores, Download). En la versión utilizada, el navegador descargó automáticamente el JSON con un nombre derivado del workflow. Puedes conservarlo o renombrarlo a biblioteca-diagnostico-ok.json. Verifica que contiene los nodos. No compartas el respaldo si contiene datos sensibles.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/04-exportar-json.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 04. Opción Export JSON del menú actual."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/04-exportar-json.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 04. Opción Export JSON del menú actual.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/05-json-descargado.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 05. Descarga directa del archivo JSON con el nombre del workflow."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/05-json-descargado.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 05. Descarga directa del archivo JSON con el nombre del workflow.</figcaption></figure>


### Paso C. Provocar una falla reversible

Cambia únicamente la consulta del nodo Postgres:

```sql
SELECT id, titulo, autor
FROM libros_demo_inexistente
ORDER BY id;
```

La tabla ficticia debe estar ausente; si existe en tu base, usa otro nombre que hayas comprobado que no existe. Esta instrucción solo intenta leer: no crea, elimina ni modifica registros.

Ejecuta manualmente, anota la hora y revisa el error del nodo. Si la instancia guarda ejecuciones manuales, también podrás ver la ejecución en Executions. Consulta los logs:

```cmd
docker compose logs --since 5m --tail 50 postgres
```

Busca relation does not exist o el mensaje equivalente. PostgreSQL suele registrar errores de consulta con su configuración normal; si no aparece, verifica la hora, el contenedor y la configuración de logging. No inventes una evidencia. El nodo de n8n puede mostrar información más útil que el log de su proceso.


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/06-workflow-error.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 06. El trigger funciona; el nodo Consultar libros termina en error."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/06-workflow-error.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 06. El trigger funciona; el nodo Consultar libros termina en error.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/07-error-sql.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 07. El nodo muestra la consulta incorrecta y relation does not exist."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/07-error-sql.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 07. El nodo muestra la consulta incorrecta y relation does not exist.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/08-docker-logs.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 08. Docker Desktop, pestaña Logs del contenedor postgres-1: error y sentencia SQL."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/08-docker-logs.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 08. Docker Desktop, pestaña Logs del contenedor postgres-1: error y sentencia SQL.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/10-terminal-logs.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 10. El mismo error obtenido con docker compose logs --tail 30 postgres; ruta personal ocultada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/10-terminal-logs.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 10. El mismo error obtenido con docker compose logs --tail 30 postgres; ruta personal ocultada.</figcaption></figure>

### Paso D. Restaurar el workflow

**Advertencia comprobada:** importar sobre el workflow existente agrega nodos y notas al lienzo; no sustituye automáticamente los elementos anteriores. Si ocurre, deshaz únicamente esa importación o descarta la copia. Conserva el original y crea un workflow vacío.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/11-menu-importar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 11. Menú Import: From URL y From file."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/11-menu-importar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 11. Menú Import: From URL y From file.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/12-respaldo-local.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 12. Respaldo JSON descargado y disponible en Windows."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/12-respaldo-local.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 12. Respaldo JSON descargado y disponible en Windows.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/13-importacion-duplicada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 13. Error frecuente: importar sobre un lienzo ocupado duplica elementos y conserva el nodo fallido."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/13-importacion-duplicada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 13. Error frecuente: importar sobre un lienzo ocupado duplica elementos y conserva el nodo fallido.</figcaption></figure>

Abre un workflow nuevo, independiente y sin publicar. En el menú del editor usa **Import → From file** con el respaldo descargado.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/14-workflow-vacio.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 14. Nuevo workflow vacío."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/14-workflow-vacio.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 14. Nuevo workflow vacío.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/15-importar-en-vacio.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 15. Importación sobre un lienzo vacío."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/15-importar-en-vacio.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 15. Importación sobre un lienzo vacío.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/16-seleccionar-respaldo.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 16. Selección del JSON descargado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/16-seleccionar-respaldo.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 16. Selección del JSON descargado.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/17-nodos-importados.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 17. Nodos y notas recuperados sin duplicados."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/17-nodos-importados.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 17. Nodos y notas recuperados sin duplicados.</figcaption></figure>

 Guarda con otro nombre, Biblioteca - Recuperado. Comprueba que la consulta original está restaurada y vuelve a seleccionar la credencial de Biblioteca si fuera necesario. No importes sobre el CRUD de producción.

Ejecuta y compara el resultado con la línea base. Deja los workflows de diagnóstico sin publicar. Un JSON recuperado no restaura los datos de la base ni el historial de ejecución.


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/18-workflow-renombrado.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 18. Workflow independiente renombrado Recuperado."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/18-workflow-renombrado.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 18. Workflow independiente renombrado Recuperado.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/19-consulta-restaurada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 19. Consulta original restaurada y referencia a credencial conservada en la misma instancia, antes de ejecutar."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/19-consulta-restaurada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 19. Consulta original restaurada y referencia a credencial conservada en la misma instancia, antes de ejecutar.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/20-ejecucion-recuperada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 20. Workflow recuperado ejecutado correctamente: ambos nodos en verde."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/20-ejecucion-recuperada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 20. Workflow recuperado ejecutado correctamente: ambos nodos en verde.</figcaption></figure>


<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/21-resultados-recuperados.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 21. Los mismos tres registros de la línea base: recuperación comprobada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-logs-recuperacion/21-resultados-recuperados.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 21. Los mismos tres registros de la línea base: recuperación comprobada.</figcaption></figure>

### Paso E. Verificar el servicio existente

En Postman, ejecuta nuevamente el GET Listar libros de la colección anterior (si está publicado y configurado). Debe conservar su comportamiento habitual. No necesitas ejecutar POST, PATCH ni DELETE.

## 8. Actividad práctica y evidencias

| Evidencia | Qué debe mostrar |
|---|---|
| 1 | Workflow funcional antes del error |
| 2 | JSON exportado, sin secretos visibles |
| 3 | Nodo con error y consulta incorrecta |
| 4 | Log de PostgreSQL relacionado con el error, o explicación verificable si no se registra |
| 5 | Workflow restaurado en un espacio independiente |
| 6 | Resultado correcto y comparación con el inicio |

Entrega un registro breve con síntoma, causa probable, evidencia que confirma la causa, acción aplicada y resultado. Si no logras restaurar, conserva la evidencia y describe el bloqueo.

## 9. Documentación oficial

- [Docker Compose logs](https://docs.docker.com/reference/cli/docker/compose/logs/)
- [Docker Desktop: Logs](https://docs.docker.com/desktop/use-desktop/logs/)
- [n8n: configuración de logs](https://docs.n8n.io/hosting/logging-monitoring/logging/)
- [n8n: exportar e importar workflows](https://docs.n8n.io/workflows/export-import/)
- [n8n: ejecuciones](https://docs.n8n.io/workflows/executions/all-executions/)
- [n8n: comandos administrativos](https://docs.n8n.io/hosting/cli-commands/)

**Resultado real:** recuperación confirmada en la instancia local. El respaldo JSON recuperó la configuración y la referencia de la credencial existente; volvió a ejecutarse la consulta con los mismos tres libros. No se ejecutaron escrituras, no se eliminaron volúmenes y no se probó una restauración integral de la instancia. El GET adicional del CRUD publicado queda como comprobación opcional, no como evidencia realizada en este laboratorio.
