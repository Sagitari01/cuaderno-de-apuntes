# n8n y Docker: logs, diagnóstico y recuperación de workflows

**Semana 4 · Apunte 26 · Biblioteca · 4 de diciembre de 2026**

> Material preparado para la sesión. Los ejemplos y resultados esperados son didácticos; la ejecución y las evidencias reales todavía están pendientes.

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

```text
Solicitud → n8n → nodo PostgreSQL → base Biblioteca
   ↓         ↓             ↓                ↓
Respuesta   Ejecución      Error del nodo   Log SQL
```

## 3. Qué es un log y cómo interpretarlo

Un log es un registro que emite una aplicación o servicio. Puede incluir fecha, nivel, componente y mensaje. No todas las aplicaciones utilizan el mismo formato.

Ejemplo ilustrativo (no corresponde a una captura real):

```text
postgres-1 | 2026-12-04 21:00:00 UTC [42] ERROR: relation "libros_demo_inexistente" does not exist
```

| Fragmento | Significado |
|---|---|
| postgres-1 | Prefijo de Compose que identifica el contenedor |
| 2026-12-04 21:00:00 UTC | Fecha y hora del registro |
| [42] | Identificador del proceso PostgreSQL en este ejemplo |
| ERROR | Nivel del mensaje |
| relation ... does not exist | La consulta referencia un objeto que no existe o no se encuentra en el esquema de búsqueda |

| Nivel habitual | Utilidad |
|---|---|
| debug | Detalle técnico para investigar |
| info | Eventos normales de funcionamiento |
| warn | Advertencia que merece revisión |
| error | Error de una operación o componente |

Los logs pueden incluir datos de solicitudes, SQL o información sensible. No publiques registros completos sin revisarlos.

## 4. Docker Desktop y terminal

En Docker Desktop selecciona el proyecto Biblioteca, abre el contenedor correspondiente y revisa Logs. Según la versión también encontrarás una vista global de registros.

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

## 7. Laboratorio: diagnóstico y restauración sin modificar el CRUD

Crea un workflow independiente, no publicado, llamado Biblioteca - Diagnostico. Usa Manual Trigger → Postgres (Execute Query). Selecciona la credencial PostgreSQL existente de Biblioteca; no la edites.

### Paso A. Establecer una línea base

```sql
SELECT id, titulo, autor
FROM libros
ORDER BY id;
```

Ejecuta manualmente. Registra la cantidad de filas y el resultado. Los tres libros del laboratorio anterior son una referencia, no un requisito si tu catálogo cambió.

### Paso B. Exportar el respaldo

Guarda el workflow y abre el menú de tres puntos del editor → Download. Guarda el JSON como biblioteca-diagnostico-ok.json. Verifica que el archivo existe, contiene los nodos y no está vacío. No publiques este archivo si contiene datos sensibles.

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

### Paso D. Restaurar el workflow

Abre un workflow nuevo, independiente y sin publicar. En el menú del editor usa Import from File con biblioteca-diagnostico-ok.json. Guarda con otro nombre, Biblioteca - Recuperado. Comprueba que la consulta original está restaurada y vuelve a seleccionar la credencial de Biblioteca si fuera necesario. No importes sobre el CRUD de producción.

Ejecuta y compara el resultado con la línea base. Deja los workflows de diagnóstico sin publicar. Un JSON recuperado no restaura los datos de la base ni el historial de ejecución.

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

**Estado de la práctica:** preparación documental; pendiente de ejecución real y capturas.
