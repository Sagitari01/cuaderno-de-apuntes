# CRUD con PostgreSQL y n8n

**Guía 20 · Semana 4 · 1 de diciembre de 2026**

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
Descarga el JSON al final de esta guía. En n8n crea un workflow e importa el archivo mediante Import from File. Abre cada uno de los cuatro nodos PostgreSQL y selecciona la credencial anterior. Las credenciales no se exportan. Guarda y publica/activa. Las rutas nuevas tienen el prefijo biblioteca/crud y no reemplazan las de ayer. Mantén el entorno local; no publiques estas rutas mediante túneles, porque no tienen autenticación. El HMAC de ayer firmaba solo mensaje y no protege las operaciones CRUD.

## 3. Operaciones
| Método | Ruta de producción | SQL | Respuesta |
|---|---|---|---|
| GET | /webhook/biblioteca/crud/libros | SELECT | 200 |
| POST | /webhook/biblioteca/crud/libros | INSERT | 201 / 400 |
| PATCH | /webhook/biblioteca/crud/libros/:id | UPDATE | 200 / 400 / 404 |
| DELETE | /webhook/biblioteca/crud/libros/:id | DELETE | 200 / 400 / 404 / 409 |

## 4. Cómo funciona cada nodo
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
Importa la colección. Conserva baseUrl como http://localhost:5678 o adapta el puerto si lo cambiaste ayer. Ejecuta en orden: la creación guarda automáticamente libroId, que se reutiliza para modificar y eliminar exclusivamente el libro de prueba. No ejecutes las solicitudes de modificación o eliminación antes de crear. La prueba 409 supone que el libro inicial 1 conserva su préstamo; compruébalo antes. Si hay datos distintos, elige un libro con préstamos. Comprueba los cambios en Adminer. Los 400, 404 y 409 esperados son pruebas exitosas de control de errores.

## 7. Desafío
Implementa una ruta para registrar un préstamo y otra para marcarlo como devuelto. Comprueba que libro_id exista y que la devolución no se duplique. Explica por qué no se deben borrar préstamos históricos. No se requiere IA para estas reglas deterministas.

## Descargas
- [Workflow CRUD con notas](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-crud-postgresql/biblioteca-crud.workflow.json)
- [Colección Postman](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-crud-postgresql/biblioteca-crud.postman_collection.json)

## Capturas reales y evidencias
Pendientes de ejecución real en Docker, n8n, Adminer y Postman. No se incluyen imágenes simuladas. Registrar estado inicial, importación, credenciales enmascaradas, notas del workflow, cada operación, pruebas negativas y estado final. Los resultados de la tabla son esperados, no comprobados aún.
