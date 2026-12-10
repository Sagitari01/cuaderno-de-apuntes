# SQL desde cero hasta consultas avanzadas con PostgreSQL y Supabase

**Material extra · Complemento de los apuntes 19–22**

## 1. Problema y objetivos
Hasta ahora Postman envía peticiones HTTP, n8n valida y decide, y PostgreSQL conserva la información. ¿Qué hace realmente el nodo SQL? Aprenderemos a consultar, crear, actualizar y eliminar datos; relacionar tablas; agrupar; controlar transacciones y entender las consultas parametrizadas del workflow. Al final veremos cómo llevar el mismo modelo a Supabase sin confundir su API con SQL.

No reinstales nada. Abre Adminer (http://localhost:8080), selecciona PostgreSQL, servidor postgres, usuario biblioteca y la base biblioteca. En el menú izquierdo pulsa **Comando SQL**. En cada ejemplo copia la consulta, pulsa Ejecutar y analiza la salida. Las lecturas pueden hacerse en biblioteca; los ejemplos de escritura se ejecutan en biblioteca_restaurada o biblioteca_migrada, o en una copia de práctica. Si estás en otro equipo, crea y restaura la copia según el apunte 21 antes de escribir.

**Lectura mínima:** secciones 2–4 antes del primer CRUD (Apunte 20); las posteriores son profundización. Si no tienes una base de práctica, utiliza el [SQL inicial de la biblioteca](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/01-init.sql) en una base vacía y separada, siguiendo el [Apunte 19](#/c/construccion-agentes-ia-automatizacion/n8n-webhooks-postgresql). No ejecutes ese script sobre una base ya inicializada.

## 2. Modelo relacional que ya tenemos

```sql
CREATE TABLE libros (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  titulo text NOT NULL,
  autor text NOT NULL
);
CREATE TABLE prestamos (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  libro_id integer NOT NULL REFERENCES libros(id),
  lector text NOT NULL,
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  devuelto boolean NOT NULL DEFAULT false
);
INSERT INTO libros (titulo, autor) VALUES
 ('El principito','Antoine de Saint-Exupéry'),
 ('La tregua','Mario Benedetti'),
 ('Sub terra','Baldomero Lillo');
INSERT INTO prestamos (libro_id,lector,devuelto) VALUES
 (1,'Ana',false),(2,'Luis',true);
```

Este es el script de inicialización original, para leer y comprender, no para volver a ejecutarlo en una base que ya tiene tablas.

- Tabla: conjunto de registros con columnas definidas.
- Fila: un libro o un préstamo concreto.
- INTEGER, TEXT, DATE, BOOLEAN: tipos de dato.
- PRIMARY KEY: identifica cada fila sin duplicados.
- GENERATED ALWAYS AS IDENTITY: genera el identificador automáticamente.
- NOT NULL: exige un valor; DEFAULT: proporciona un valor si se omite la columna.
- FOREIGN KEY: impide préstamos que apunten a libros inexistentes.

Relación: un libro puede tener cero o muchos préstamos. Cada préstamo pertenece a un libro. Un libro devuelto conserva su historial.

## 3. SQL básico: leer y filtrar
```sql
SELECT * FROM libros;
SELECT id, titulo, autor FROM libros ORDER BY id;
SELECT * FROM libros WHERE id = 1;
SELECT * FROM libros WHERE titulo ILIKE '%principito%';
SELECT * FROM prestamos WHERE devuelto = false;
SELECT * FROM prestamos WHERE devuelto = false AND fecha >= DATE '2026-11-30';
SELECT * FROM libros ORDER BY titulo LIMIT 2;
```

SELECT elige columnas; FROM indica la tabla; WHERE filtra; AND exige ambas condiciones; OR acepta cualquiera; ILIKE compara texto sin distinguir mayúsculas (propio de PostgreSQL); ORDER BY ordena; LIMIT limita filas. Para paginar, agrega OFFSET y un orden estable. NULL no es cero ni texto vacío: se comprueba con IS NULL o IS NOT NULL.

Resultado de referencia: tres libros iniciales, dos préstamos históricos, uno pendiente (Ana). En el equipo personal puede existir un cuarto libro creado por el CRUD.

## 4. SQL básico: escribir sin destruir datos
En la copia de práctica, ejecuta este bloque en una sola solicitud de Adminer. El registro es temporal; la secuencia sí puede avanzar.

```sql
BEGIN;
INSERT INTO libros (titulo, autor)
VALUES ('Libro de práctica SQL', 'Autor ficticio')
RETURNING id, titulo, autor;
ROLLBACK;
```

INSERT agrega una fila. VALUES aporta sus valores en el mismo orden. RETURNING devuelve la fila creada. El ID no se escribe porque lo genera PostgreSQL. BEGIN inicia una transacción y ROLLBACK revierte la fila. COMMIT confirmaría los cambios.

Para probar UPDATE y DELETE en una única transacción sin asumir un ID, usa el título único de práctica en una copia vacía de ese ejemplo:

```sql
BEGIN;
INSERT INTO libros (titulo, autor)
VALUES ('SQL-DEMO-TEMPORAL', 'Autor ficticio');
UPDATE libros SET titulo = 'SQL-DEMO-ACTUALIZADO'
WHERE titulo = 'SQL-DEMO-TEMPORAL' RETURNING *;
DELETE FROM libros WHERE titulo = 'SQL-DEMO-ACTUALIZADO' RETURNING *;
ROLLBACK;
```

UPDATE modifica; SET indica qué cambia; DELETE elimina filas. Nunca omitas WHERE en una actualización o eliminación salvo que quieras afectar toda la tabla. Antes de escribir, ejecuta un SELECT con la misma condición. En aplicaciones reales identifica por clave primaria, no por título. No confundas DELETE (filas) con DROP TABLE (estructura y datos).

## 5. SQL intermedio: relacionar y resumir
```sql
SELECT p.id, l.titulo, p.lector, p.fecha, p.devuelto
FROM prestamos AS p
JOIN libros AS l ON l.id = p.libro_id
ORDER BY p.id;
```

AS asigna alias; JOIN une filas mediante la relación indicada por ON. En nuestra biblioteca devuelve El principito/Ana y La tregua/Luis. INNER JOIN excluye libros sin préstamos.

```sql
SELECT l.id, l.titulo, COUNT(p.id) AS cantidad_prestamos
FROM libros l
LEFT JOIN prestamos p ON p.libro_id = l.id
GROUP BY l.id, l.titulo
ORDER BY l.id;
```

LEFT JOIN conserva todos los libros. COUNT(p.id) cuenta préstamos reales; COUNT(*) contaría también la fila vacía producida por LEFT JOIN. GROUP BY agrupa. Sub terra tendrá cero. Para filtrar grupos, agrega HAVING COUNT(p.id) > 0 antes de ORDER BY. WHERE filtra filas antes de agrupar, HAVING filtra grupos después.

```sql
SELECT COUNT(*) AS total,
       COUNT(*) FILTER (WHERE NOT devuelto) AS pendientes,
       COUNT(*) FILTER (WHERE devuelto) AS devueltos
FROM prestamos;
```

Con los datos iniciales: 2 total, 1 pendiente y 1 devuelto.

## 6. SQL avanzado: expresar reglas y generar JSON
```sql
SELECT id, lector,
       CASE WHEN devuelto THEN 'Devuelto' ELSE 'Pendiente' END AS estado
FROM prestamos;
```

CASE produce un valor según una condición. COALESCE(a,b) devuelve el primer valor no nulo. EXISTS comprueba si hay al menos una fila; NOT EXISTS comprueba que no haya ninguna.

```sql
SELECT l.id, l.titulo
FROM libros l
WHERE NOT EXISTS (
    SELECT 1 FROM prestamos p WHERE p.libro_id = l.id
);
```

Esta consulta muestra libros sin ningún préstamo histórico. Es la misma regla que usamos para permitir una eliminación. No equivale a disponibilidad actual: para saber si tiene préstamos pendientes habría que añadir AND NOT p.devuelto.

```sql
WITH resumen AS (
  SELECT libro_id, COUNT(*) AS total
  FROM prestamos GROUP BY libro_id
)
SELECT l.titulo, COALESCE(r.total, 0) AS total
FROM libros l LEFT JOIN resumen r ON r.libro_id = l.id;
```

WITH define una expresión de tabla común (CTE) que la consulta siguiente puede utilizar. Ayuda a separar pasos y comprender resultados.

```sql
SELECT 200 AS status,
       COALESCE(json_agg(l ORDER BY l.id), '[]'::json) AS datos
FROM libros l;
```

Esta es la lógica de lectura del nodo SQL Listar. json_agg reúne filas en un arreglo JSON; COALESCE evita devolver null cuando la tabla está vacía; ::json convierte un literal al tipo JSON. El 200 es una columna del resultado, no un código HTTP enviado automáticamente por PostgreSQL: n8n lo utiliza en Respond to Webhook.

## 7. SQL avanzado aplicado al CRUD real
Los siguientes ejemplos se explican en el nodo PostgreSQL de n8n (Execute Query). $1, $2 y $3 son parámetros del controlador, no valores que puedan pegarse directamente en Adminer sin definirlos. Para practicar en Adminer utiliza los ejemplos literales de la sección 4, no concatenes entradas de usuario.

### Crear: INSERT y RETURNING
```sql
WITH nuevo AS (
  INSERT INTO libros (titulo, autor) VALUES ($1, $2)
  RETURNING *
)
SELECT 201 AS status, row_to_json(nuevo) AS datos FROM nuevo;
```
En Query Parameters: `{{ [$json.titulo, $json.autor] }}`. El nodo Code valida título y autor; IF decide si llega a SQL; RETURNING devuelve el ID generado; row_to_json convierte una fila en objeto. El Respond to Webhook usa status y datos.

### Actualizar parcialmente: UPDATE y COALESCE
```sql
WITH cambio AS (
  UPDATE libros
  SET titulo = COALESCE($2::text,titulo),
      autor = COALESCE($3::text,autor)
  WHERE id = $1::integer RETURNING *
)
SELECT CASE WHEN EXISTS(SELECT 1 FROM cambio) THEN 200 ELSE 404 END AS status,
       (SELECT row_to_json(cambio) FROM cambio) AS datos;
```
Parámetros: `{{ [$json.id, $json.titulo, $json.autor] }}`. Si solo llega título, autor es null y se conserva el original. El validador rechaza campos vacíos. Si no existe ID, la CTE no devuelve filas y se produce 404.

### Eliminar con integridad referencial
```sql
WITH borrado AS (
  DELETE FROM libros l
  WHERE l.id = $1::integer
    AND NOT EXISTS (SELECT 1 FROM prestamos p WHERE p.libro_id = l.id)
  RETURNING l.*
)
SELECT CASE
  WHEN EXISTS(SELECT 1 FROM borrado) THEN 200
  WHEN EXISTS(SELECT 1 FROM libros WHERE id = $1::integer) THEN 409
  ELSE 404 END AS status,
  (SELECT row_to_json(borrado) FROM borrado) AS datos;
```
Parámetro: `{{ [$json.id] }}`. Si el libro existe pero tiene préstamos históricos, devuelve 409. Si no existe, 404. La clave foránea permanece como protección final, incluso si dos operaciones ocurren al mismo tiempo. En producción se debe manejar también el error de restricción SQLSTATE 23503.

### Seguridad y errores
Los parámetros separan el código SQL de los datos. No construyas WHERE mediante concatenación de texto recibido por el webhook. El usuario no decide nombres de tablas o columnas: si son dinámicos, usa una lista de permitidos. Valida también tipos, longitudes y autorización. Los 400, 404 y 409 son decisiones de nuestro flujo; no todos los errores de PostgreSQL se traducen automáticamente a esos códigos.

## 8. Vistas, índices y transacciones
```sql
EXPLAIN SELECT * FROM prestamos WHERE libro_id = 1;
```
EXPLAIN muestra el plan sin ejecutar la consulta. En tablas pequeñas es normal que use una lectura secuencial. Un índice puede acelerar filtros y joins, a cambio de almacenamiento y mantenimiento; no garantiza que toda consulta sea más rápida.

En la copia de práctica:
```sql
BEGIN;
CREATE INDEX IF NOT EXISTS idx_prestamos_libro_id ON prestamos(libro_id);
CREATE OR REPLACE VIEW vista_prestamos AS
SELECT p.id, l.titulo, p.lector, p.devuelto
FROM prestamos p JOIN libros l ON l.id = p.libro_id;
SELECT * FROM vista_prestamos;
ROLLBACK;
```
Una vista guarda la definición de una consulta, no una copia independiente de filas. No es lo mismo que una vista materializada. Los índices de claves primarias se crean automáticamente; PostgreSQL no crea automáticamente un índice en la columna que referencia una clave foránea.

## 9. PostgreSQL local frente a Supabase
Supabase no utiliza otro dialecto de SQL: cada proyecto tiene PostgreSQL. Las consultas, tipos, CTE, restricciones y funciones JSON anteriores se mantienen. Cambian la administración, el acceso y la seguridad.

| Aspecto | Laboratorio local | Supabase administrado |
|---|---|---|
| Interfaz | Adminer | Table Editor y SQL Editor |
| Conexión desde n8n | postgres:5432, biblioteca | Datos de Connect del proyecto, generalmente base postgres |
| Acceso | Red Compose local | Conexión remota con TLS, o Data API HTTPS |
| Autorización | Roles y permisos PostgreSQL | Roles, grants, RLS y Auth según arquitectura |
| API | Webhooks propios de n8n | Data API REST/GraphQL y funciones RPC, además de webhooks propios |
| Respaldo | pg_dump / pg_restore y archivos | Backups según plan, CLI y migraciones |
| Extensiones | Instalación/gestión propia | Extensiones disponibles según plataforma |

### Práctica opcional en Supabase (no es requisito para el laboratorio local)
En un proyecto de pruebas vacío, abre SQL Editor y revisa el script original de la sección 2. Crea las tablas public.libros y public.prestamos una sola vez con sus datos ficticios, sin DROP ni sobrescribir tablas existentes. Ejecuta SELECT y JOIN. Comprueba el esquema desde Table Editor.

Para conectar n8n, abre Connect, copia los parámetros reales y crea una credencial nueva (no reemplaces la local). Usa conexión directa si tu red la admite, o Session pooler para IPv4. Usa TLS con validación según la configuración del servicio. El pooler de transacciones compartido no admite prepared statements; no asumas compatibilidad de todos los controladores. No confundas contraseña de la base de datos con las claves de la Data API. Utiliza permisos mínimos para un backend real, no el rol administrador postgres como credencial de producción.

### RLS: diferencia especialmente importante
Row Level Security es una característica de PostgreSQL que Supabase integra con Auth y su API. Los permisos de tabla (GRANT) y las políticas RLS se complementan. Habilitar RLS sin políticas para los roles normales bloquea su acceso; un propietario o rol privilegiado puede eludir RLS. Una consulta exitosa en SQL Editor no prueba que un usuario de la aplicación pueda leer la misma tabla.

Ejemplo de solo lectura de catálogo ficticio, únicamente si se desea permitir lectura a usuarios autenticados del proyecto de prueba:

```sql
ALTER TABLE public.libros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prestamos ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.libros TO authenticated;
CREATE POLICY catalogo_autenticado ON public.libros
FOR SELECT TO authenticated USING (true);
```
Esta política no permite escritura ni lectura de préstamos. No la ejecutes sobre un proyecto existente sin revisar sus políticas y grants. Comprueba también que no existen otras políticas que otorguen acceso indeseado. No expongas el historial de lectores; un sistema real requiere identificadores de usuario y políticas de pertenencia. Las claves secret/service_role son de servidor y pueden eludir RLS: jamás las publiques ni las entregues al navegador. Una API key pública no sustituye la identidad del usuario.

### Ejemplo REST equivalente
Una consulta del catálogo puede expresarse como GET /rest/v1/libros?select=id,titulo,autor&order=id.asc en la Data API, con la clave pública correspondiente y el token de usuario cuando corresponda. No se envía texto SQL al endpoint. Las políticas y permisos deciden el acceso. POST, PATCH y DELETE de esta API tienen sus propias convenciones de respuesta; no son los webhooks del laboratorio ni garantizan los mismos códigos personalizados. Para lógica compleja puede utilizarse una función SQL invocada por RPC con permisos revisados.

### Migrar sin confundir infraestructura y esquema
El esquema y los datos ficticios son portables entre PostgreSQL compatibles. No se copian a ciegas esquemas internos de Supabase (auth, storage), roles del servidor ni contraseñas locales. Usa las herramientas de migración y backup recomendadas por Supabase, revisa versiones, extensiones, grants y RLS, y prueba primero en un destino separado. Las copias de la base de datos no incluyen los archivos de Storage. Los backups administrados dependen del plan.

## 10. Actividad progresiva
- Inicial: consulta los libros y los préstamos pendientes; ordena por título.
- Intermedio: muestra cuántos préstamos tiene cada libro, incluidos los que no tienen ninguno.
- Avanzado: prepara un resumen JSON y explica cómo n8n transforma el status de SQL en una respuesta HTTP.
- Extensión: explica qué rol y política necesitaría un catálogo de lectura en Supabase sin exponer préstamos.
- Criterios: resultados correctos, uso de JOIN y condiciones, consultas parametrizadas en n8n, explicación de la integridad referencial y ausencia de modificaciones accidentales.

## Referencias oficiales
- https://www.postgresql.org/docs/current/sql.html
- https://www.postgresql.org/docs/current/queries.html
- https://supabase.com/docs/guides/database/overview
- https://supabase.com/docs/guides/database/connecting-to-postgres
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/platform/backups
- https://supabase.com/docs/guides/deployment/database-migrations

## Evidencias de aprendizaje
Las consultas CRUD, JOIN y la inserción con ROLLBACK provienen del laboratorio real del 2 de diciembre. Los ejercicios adicionales y la adaptación a Supabase son material complementario, no pruebas ejecutadas en un proyecto remoto. Consultar las capturas de los apuntes 20 y 21 para observar los resultados reales.
