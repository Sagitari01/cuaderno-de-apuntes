# CRUD con PostgreSQL y n8n

**Apunte 20 · Semana 4 · 1 de diciembre de 2026**

## Problema
Ayer consultamos libros y préstamos y verificamos una firma HMAC. Hoy necesitamos mantener el catálogo: crear, consultar, modificar y eliminar libros sin romper las relaciones existentes. No se modifica el esquema de ayer.

## 1. Reutilizar el laboratorio
Abre la misma carpeta del laboratorio anterior, donde están compose.yaml y 01-init.sql. Ejecuta:

```sh
docker compose up -d
docker compose ps
```

No copies el Compose a otra carpeta ni uses down -v: el nombre del proyecto y los volúmenes permiten conservar las tablas y los workflows. Adminer: http://localhost:8080; n8n: http://localhost:5678. Usa la conexión PostgreSQL anterior (host postgres, puerto 5432, base biblioteca). Comprueba SELECT * FROM libros; y SELECT * FROM prestamos; en Adminer.

## 2. Importar el workflow
Descarga el JSON al final de este apunte. En n8n crea un workflow e importa el archivo mediante Import from File. Abre cada uno de los cuatro nodos PostgreSQL y selecciona la credencial anterior. Las credenciales no se exportan. Guarda y publica/activa. Las rutas nuevas tienen el prefijo biblioteca/crud y no reemplazan las de ayer. Mantén el entorno local; no publiques estas rutas mediante túneles, porque no tienen autenticación. El HMAC de ayer firmaba solo mensaje y no protege las operaciones CRUD.

## 3. Operaciones
| Método | Ruta de producción | SQL | Respuesta |
|---|---|---|---|
| GET | /webhook/biblioteca/crud/libros | SELECT | 200 |
| POST | /webhook/biblioteca/crud/libros | INSERT | 201 / 400 |
| PATCH | /webhook/biblioteca/crud/libros/:id | UPDATE | 200 / 400 / 404 |
| DELETE | /webhook/biblioteca/crud/libros/:id | DELETE | 200 / 400 / 404 / 409 |

## 4. Cómo funciona cada nodo

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/tabla-y-operacion.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/tabla-y-operacion.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Relación de libros y préstamos por PK y FK, operaciones SELECT, INSERT, UPDATE y DELETE."></a><figcaption>Lámina didáctica propia. La integridad referencial exige comprobar relaciones antes de eliminar un libro. Una lectura no altera datos. <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/tabla-y-operacion.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>
Webhook recibe método, parámetros de ruta y JSON. Code comprueba los datos; IF separa la ruta válida de la inválida. PostgreSQL ejecuta la consulta únicamente en la ruta válida. Respond to Webhook entrega el código HTTP y los datos. Una salida de error SQL devuelve 500 sin mostrar detalles internos. Las notas adhesivas explican cada fila del flujo.

### JavaScript de validación
```javascript
const body = $json.body ?? {};
const params = $json.params ?? {};
const op = 'Crear';
// Validar antes de consultar la base de datos.
const id = Number(params.id);
const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : null;
const autor = typeof body.autor === 'string' ? body.autor.trim() : null;
const idValido = Number.isInteger(id) && id > 0 && id <= 2147483647;
let valido = false;
if (op === 'Crear') valido = !!titulo && !!autor;
if (op === 'Modificar') valido = idValido && (titulo !== null || autor !== null) && (body.titulo === undefined || !!titulo) && (body.autor === undefined || !!autor);
if (op === 'Eliminar') valido = idValido;
return [{json:{valido,id,titulo,autor}}];
```
body contiene los datos enviados en JSON; params contiene el identificador de la URL. ?? usa un objeto vacío cuando falta un valor. Number convierte el ID a número; Number.isInteger comprueba que sea entero. trim elimina espacios de los extremos. null representa un campo omitido. El booleano valido controla el IF. En cada fila del workflow cambia la constante op: Crear, Modificar o Eliminar. Para crear se requieren título y autor; para modificar al menos uno; para eliminar se requiere un identificador positivo.

**Antes de escribir:** si recién comienzas con SQL, lee las secciones 2–4 del [Apunte 23](#/c/construccion-agentes-ia-automatizacion/sql-postgresql-supabase). Sigue una operación de lectura: petición HTTP, nodo PostgreSQL, SELECT, filas y respuesta. Comprueba un título conocido en ambos lugares. Después practica INSERT, UPDATE y DELETE solo en la base ficticia, con un dato identificable y sin tocar préstamos ajenos.

## 5. SQL paso a paso
### Listar
SELECT devuelve todos los libros. COALESCE permite responder con [] si no hay registros.

```sql
SELECT 200 AS status, COALESCE(json_agg(l ORDER BY l.id), '[]'::json) AS datos FROM libros l;
```


### Crear
INSERT agrega una fila. RETURNING devuelve el ID generado. $1 y $2 son parámetros, no concatenación.

```sql
WITH nuevo AS (INSERT INTO libros (titulo, autor) VALUES ($1, $2) RETURNING *) SELECT 201 AS status, row_to_json(nuevo) AS datos FROM nuevo;
```
En Options → Query Parameters, usar ={{ [$json.titulo, $json.autor] }}. Los valores se envían separados del SQL: no construir consultas concatenando el texto recibido.

### Modificar
UPDATE cambia solo el ID indicado. COALESCE conserva campos omitidos. Si no existe, devuelve 404.

```sql
WITH cambio AS (UPDATE libros SET titulo=COALESCE($2::text,titulo), autor=COALESCE($3::text,autor) WHERE id=$1::integer RETURNING *) SELECT CASE WHEN EXISTS(SELECT 1 FROM cambio) THEN 200 ELSE 404 END AS status, (SELECT row_to_json(cambio) FROM cambio) AS datos;
```
En Options → Query Parameters, usar ={{ [$json.id, $json.titulo, $json.autor] }}. Los valores se envían separados del SQL: no construir consultas concatenando el texto recibido.

### Eliminar
DELETE solo elimina libros sin préstamos asociados, incluso históricos. 409 indica conflicto; nunca se borran préstamos en cascada.

```sql
WITH borrado AS (DELETE FROM libros l WHERE l.id=$1::integer AND NOT EXISTS (SELECT 1 FROM prestamos p WHERE p.libro_id=l.id) RETURNING l.*) SELECT CASE WHEN EXISTS(SELECT 1 FROM borrado) THEN 200 WHEN EXISTS(SELECT 1 FROM libros WHERE id=$1::integer) THEN 409 ELSE 404 END AS status, (SELECT row_to_json(borrado) FROM borrado) AS datos;
```
En Options → Query Parameters, usar ={{ [$json.id] }}. Los valores se envían separados del SQL: no construir consultas concatenando el texto recibido.

WITH permite nombrar el resultado de una operación. RETURNING recupera la fila afectada. CASE elige un código HTTP según el resultado. row_to_json convierte la fila en un objeto JSON. En UPDATE, COALESCE conserva el valor anterior si el parámetro es null. La clave foránea impide borrar un libro que tenga préstamos; el control NOT EXISTS permite anticipar ese conflicto. Una carrera concurrente podría producir un error de restricción que aquí se trata como 500; producción requiere manejo específico de SQLSTATE.

## 6. Probar en Postman

### Configurar rutas dinámicas (obligatorio)
En la versión de n8n probada, las rutas con :id incluyen un UUID propio del webhook. Abre Webhook Modificar y Webhook Eliminar, selecciona Production URL y copia cada URL completa. En las variables de la colección, define patchUrl y deleteUrl con la URL respectiva **sin el segmento final /:id**. No copies el UUID de otro participante. Las solicitudes 03 y 07 usan patchUrl; 06, 08 y 09 usan deleteUrl. GET y POST mantienen baseUrl. Si aparece "webhook is not registered", revisa la URL publicada; si aparece "Libro no encontrado", la petición sí llegó al flujo. Guarda las variables antes de ejecutar.

Importa la colección. Conserva baseUrl como http://localhost:5678 o adapta el puerto si lo cambiaste ayer. Ejecuta en orden: la creación guarda automáticamente libroId, que se reutiliza para modificar y eliminar exclusivamente el libro de prueba. No ejecutes las solicitudes de modificación o eliminación antes de crear. La prueba 409 supone que el libro inicial 1 conserva su préstamo; compruébalo antes. Si hay datos distintos, elige un libro con préstamos. Comprueba los cambios en Adminer. Los 400, 404 y 409 esperados son pruebas exitosas de control de errores.

## 7. Desafío
Implementa una ruta para registrar un préstamo y otra para marcarlo como devuelto. Comprueba que libro_id exista y que la devolución no se duplique. Explica por qué no se deben borrar préstamos históricos. No se requiere IA para estas reglas deterministas.

## Descargas
- [Workflow CRUD con notas](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-crud-postgresql/biblioteca-crud.workflow.json)
- [Colección Postman](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-crud-postgresql/biblioteca-crud.postman_collection.json)

## Capturas reales y evidencias

Validación realizada el 2 de diciembre de 2026: las diez solicitudes devolvieron los códigos esperados después de corregir las URLs dinámicas. Se creó el ID 4, se modificó conservando el autor, se eliminó y se recuperaron los tres libros iniciales. La prueba de eliminación del libro con préstamo devolvió 409. La colección se ajustó para usar variables configurables por instalación; la revisión se importó en el segundo computador y el docente confirmó su funcionamiento; las diez pruebas documentadas corresponden a la primera instancia. Las capturas gráficas de la sesión se presentan a continuación; pulsa Ampliar para ver el detalle.

<!-- ANEXO EVIDENCIAS REALES 2026-12-02 -->

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/01-adminer-tablas.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 01. Tablas originales en Adminer."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/01-adminer-tablas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 01" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 01. Tablas originales en Adminer.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/02-estructura-libros.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 02. Estructura de libros e identidad automática."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/02-estructura-libros.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 02" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 02. Estructura de libros e identidad automática.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/03-libros-originales.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 03. Los tres libros originales."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/03-libros-originales.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 03" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 03. Los tres libros originales.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/04-estructura-prestamos.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 04. Estructura de préstamos y clave foránea."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/04-estructura-prestamos.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 04" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 04. Estructura de préstamos y clave foránea.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/05-prestamos-originales.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 05. Dos préstamos originales."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/05-prestamos-originales.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 05" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 05. Dos préstamos originales.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/06-workflow-completo.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 06. Workflow CRUD completo y notas adhesivas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/06-workflow-completo.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 06" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 06. Workflow CRUD completo y notas adhesivas.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/07-detalle-rutas.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 07. Detalle de las rutas GET, POST y PATCH."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/07-detalle-rutas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 07" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 07. Detalle de las rutas GET, POST y PATCH.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/08-sql-listar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 08. Nodo SQL Listar: SELECT y agregación JSON."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/08-sql-listar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 08" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 08. Nodo SQL Listar: SELECT y agregación JSON.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/09-sql-crear.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 09. Nodo SQL Crear: INSERT con parámetros."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/09-sql-crear.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 09" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 09. Nodo SQL Crear: INSERT con parámetros.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/10-sql-modificar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 10. Nodo SQL Modificar: UPDATE y COALESCE."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/10-sql-modificar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 10" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 10. Nodo SQL Modificar: UPDATE y COALESCE.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/11-sql-eliminar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 11. Nodo SQL Eliminar: DELETE protegido por NOT EXISTS."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/11-sql-eliminar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 11" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 11. Nodo SQL Eliminar: DELETE protegido por NOT EXISTS.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/12-get-listar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 12. Prueba 01: GET devuelve 200 y tres libros."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/12-get-listar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 12" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 12. Prueba 01: GET devuelve 200 y tres libros.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/13-post-crear.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 13. Prueba 02: POST devuelve 201 e ID 4."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/13-post-crear.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 13" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 13. Prueba 02: POST devuelve 201 e ID 4.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/14-error-url-patch.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 14. Diagnóstico: 404 por URL de webhook no registrada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/14-error-url-patch.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 14" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 14. Diagnóstico: 404 por URL de webhook no registrada.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/15-webhook-modificar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 15. Webhook PATCH con ruta dinámica :id; la URL incluye UUID."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/15-webhook-modificar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 15" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 15. Webhook PATCH con ruta dinámica :id; la URL incluye UUID.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/16-patch-modificar.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 16. Prueba 03: PATCH devuelve 200 y conserva el autor."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/16-patch-modificar.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 16" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 16. Prueba 03: PATCH devuelve 200 y conserva el autor.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/17-get-cambios.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 17. Prueba 04: GET muestra cuatro libros tras la actualización."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/17-get-cambios.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 17" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 17. Prueba 04: GET muestra cuatro libros tras la actualización.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/18-post-invalido.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 18. Prueba 05: POST sin autor devuelve 400."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/18-post-invalido.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 18" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 18. Prueba 05: POST sin autor devuelve 400.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/19-delete-correcto.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 19. Prueba 06: DELETE devuelve 200 para el libro temporal."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/19-delete-correcto.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 19" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 19. Prueba 06: DELETE devuelve 200 para el libro temporal.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/20-patch-inexistente.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 20. Prueba 07: PATCH devuelve 404 de la aplicación."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/20-patch-inexistente.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 20" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 20. Prueba 07: PATCH devuelve 404 de la aplicación.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/21-delete-conflicto.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 21. Prueba 08: DELETE devuelve 409 al intentar borrar un libro con préstamo."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/21-delete-conflicto.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 21" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 21. Prueba 08: DELETE devuelve 409 al intentar borrar un libro con préstamo.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/22-delete-id-invalido.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 22. Prueba 09: identificador inválido devuelve 400."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/22-delete-id-invalido.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 22" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 22. Prueba 09: identificador inválido devuelve 400.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/23-get-final.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 23. Prueba 10: GET devuelve 200 y los tres libros originales."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-crud-postgresql/23-get-final.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 23" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 23. Prueba 10: GET devuelve 200 y los tres libros originales.</figcaption></figure>
