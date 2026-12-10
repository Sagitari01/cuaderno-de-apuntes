# Respaldo, migración y restauración de PostgreSQL

**Apunte 21 · Semana 4 · 2 de diciembre de 2026**

## Problema y objetivos
Un workflow puede funcionar correctamente y aun así perder su información si se elimina un volumen, falla una migración o se comete un error. Hoy respaldaremos la biblioteca de los apuntes 19 y 20, separaremos esquema y datos y comprobaremos la restauración en otra base. No es necesario instalar PostgreSQL fuera de Docker.

## Qué aprenderás y cómo comprobarlo

Al terminar podrás distinguir estructura y registros, generar tres tipos de respaldo, restaurar sin tocar la base original y demostrar que la copia funciona. Conocimientos previos: abrir PowerShell, levantar Compose y ejecutar SELECT (apuntes 19 y 20).

| Concepto | Ejemplo en la biblioteca |
|---|---|
| Esquema | Definición de libros y préstamos y sus relaciones |
| Datos | Títulos, autores y préstamos registrados |
| Respaldo | Copia independiente que permite recuperar información |
| Restauración | Reconstrucción de una base a partir de una copia |
| Migración | Traslado de estructura y datos a otro destino |

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/diagrama-respaldo-logico.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Respaldo lógico: pg_dump crea una copia que se restaura con psql o pg_restore en una base independiente."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/diagrama-respaldo-logico.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar imagen" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Respaldo lógico: pg_dump crea una copia que se restaura con psql o pg_restore en una base independiente.</figcaption></figure>

Las dos bases de destino se crean dentro del mismo servidor PostgreSQL. No son nuevos contenedores. Esta práctica demuestra restauración lógica, pero una copia en el mismo equipo no protege de la pérdida del disco.

## 1. Preparar el laboratorio
Desde la misma carpeta de ayer, ejecuta:
```powershell
docker compose up -d
docker compose ps
docker compose exec -T postgres psql -U biblioteca -d biblioteca -c "SELECT * FROM libros ORDER BY id;"
docker compose exec -T postgres psql -U biblioteca -d biblioteca -c "SELECT * FROM prestamos ORDER BY id;"
```
Conserva los volúmenes. Si terminaste la colección CRUD, el libro temporal habrá sido eliminado. Para demostrar persistencia puedes crear un nuevo libro de prueba mediante Postman y conservarlo durante el respaldo.

**Antes de avanzar:** comprueba que sigues en la carpeta que contiene el Compose original. En PowerShell usa `Get-Location` y `Get-ChildItem`. Si ya están activos los tres servicios, no necesitas ejecutar otra vez up. Si los datos no coinciden con la sesión anterior, comprueba el proyecto y los volúmenes antes de hacer cambios.

### Preparar un dato reconocible

Si quieres conservar un libro de la demostración CRUD, ejecuta la solicitud de creación del apunte 20 una vez terminadas sus pruebas y anota su ID. No ejecutes después las solicitudes de borrado sobre ese ID. El registro servirá para distinguir una restauración real de una base recién inicializada. Durante los tres pg_dump no ejecutes operaciones de escritura: cada respaldo tiene su propia instantánea y queremos comparar el mismo estado.

## 2. Diferenciar esquema y datos
El esquema contiene las definiciones de tablas, tipos, claves primarias, claves foráneas y secuencias. Los datos son las filas. El respaldo completo incluye ambos. pg_dump produce un respaldo lógico consistente de una base; no incluye toda la configuración del servidor ni los workflows de n8n.

## 3. Crear los archivos de respaldo

**Incidencia real del laboratorio:** Adminer 4.17.1 exportó SQL incompatible con PostgreSQL 16 (DEFAULT GENERATED ALWAYS AS IDENTITY y WITH (oids = false)); además, insertar IDs explícitos en columnas identity ALWAYS requiere un tratamiento específico. No ejecutes esa exportación, especialmente porque contiene DROP TABLE. Utiliza pg_dump, que genera un respaldo compatible con el servidor. Adminer se usa para comprobar visualmente los datos y relaciones.

Ejecuta desde PowerShell (también funciona en una terminal compatible con Docker). Generamos los archivos dentro del contenedor y después los copiamos al equipo, evitando problemas de codificación o redirección binaria de PowerShell.

```powershell
docker compose exec -T postgres pg_dump -U biblioteca -d biblioteca --schema-only --no-owner --no-privileges -f /tmp/schema.sql
docker compose exec -T postgres pg_dump -U biblioteca -d biblioteca --data-only --no-owner --no-privileges -f /tmp/data.sql
docker compose exec -T postgres pg_dump -U biblioteca -d biblioteca -Fc --no-owner --no-privileges -f /tmp/biblioteca.dump
docker compose cp postgres:/tmp/schema.sql ./schema.sql
docker compose cp postgres:/tmp/data.sql ./data.sql
docker compose cp postgres:/tmp/biblioteca.dump ./biblioteca.dump
```

- -U: usuario; -d: base origen; -f: archivo de salida.
- --schema-only: estructura sin filas.
- --data-only: filas y valores de secuencias.
- -Fc: formato personalizado para pg_restore.
- --no-owner y --no-privileges: facilitan migrar a otro propietario; no preservan permisos originales.
- Los tres archivos son complementarios: no se debe restaurar el respaldo completo encima del esquema y datos ya restaurados.

Abre schema.sql en un editor. Identifica CREATE TABLE, PRIMARY KEY, FOREIGN KEY y las secuencias de las columnas identity. En data.sql identifica COPY y los valores de secuencia. No subas respaldos reales a repositorios públicos.

### Comprobar antes de restaurar

```powershell
Get-Item .\schema.sql, .\data.sql, .\biblioteca.dump | Select-Object Name, Length
docker compose exec -T postgres pg_restore -l /tmp/biblioteca.dump
```

El listado del archivo personalizado muestra sus objetos sin restaurarlos. Los tres archivos deben existir y tener contenido. Si repites esta práctica, guarda primero los respaldos anteriores para evitar sobrescribirlos. Un archivo con tamaño mayor que cero no demuestra por sí solo que sea restaurable.

**Elige la ruta según el archivo:**

| Archivo | Herramienta | Orden |
|---|---|---|
| Respaldo personalizado .dump | pg_restore | Restaurar a una base separada vacía. |
| schema.sql y data.sql | psql | Primero estructura, luego datos, en otra base separada. |

No mezcles los comandos. Identifica origen, archivo y destino; al final compara conteos de filas, relaciones y secuencias. No sobreescribas la base activa.

## 4. Restaurar el respaldo completo en una base separada

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/dos-rutas-restauracion.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/dos-rutas-restauracion.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Base de origen con dos rutas: archivo dump restaurado por pg_restore y schema.sql seguido de data.sql mediante psql."></a><figcaption>Lámina didáctica propia. Ambas rutas usan bases de destino separadas. Comprueba filas, relaciones y secuencias después de restaurar. <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/dos-rutas-restauracion.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>
No borres la base biblioteca. Usa un nombre nuevo y comprueba que no exista. Si ya existe, elige otro nombre en todos los comandos.

```powershell
docker compose exec -T postgres createdb -U biblioteca biblioteca_restaurada
docker compose cp ./biblioteca.dump postgres:/tmp/biblioteca-restaurar.dump
docker compose exec -T postgres pg_restore -U biblioteca -d biblioteca_restaurada --no-owner --no-privileges --exit-on-error --single-transaction /tmp/biblioteca-restaurar.dump
```

Si createdb falla, no continúes hasta resolverlo. pg_restore reconstruye estructura y datos; --exit-on-error detiene el proceso ante errores y --single-transaction evita una restauración parcial.

## 5. Migración mediante archivos SQL
Practica una segunda restauración en otra base vacía. El esquema debe cargarse primero, después los datos.

```powershell
docker compose exec -T postgres createdb -U biblioteca biblioteca_migrada
docker compose cp ./schema.sql postgres:/tmp/schema-restaurar.sql
docker compose cp ./data.sql postgres:/tmp/data-restaurar.sql
docker compose exec -T postgres psql -U biblioteca -d biblioteca_migrada -v ON_ERROR_STOP=1 -1 -f /tmp/schema-restaurar.sql
docker compose exec -T postgres psql -U biblioteca -d biblioteca_migrada -v ON_ERROR_STOP=1 -1 -f /tmp/data-restaurar.sql
```

- ON_ERROR_STOP: detenerse ante el primer error.
- -1: una transacción por archivo.
- En este laboratorio las tablas no tienen dependencias circulares; en esquemas más complejos puede ser necesario otro orden o un respaldo completo.

## 6. Comprobar la restauración
Ejecuta las siguientes consultas en Adminer para biblioteca, biblioteca_restaurada y biblioteca_migrada (selecciona la base correspondiente).

```sql
SELECT COUNT(*) AS cantidad_libros FROM libros;
SELECT COUNT(*) AS cantidad_prestamos FROM prestamos;
SELECT * FROM libros ORDER BY id;
SELECT p.id, l.titulo, p.lector, p.devuelto
FROM prestamos p JOIN libros l ON l.id = p.libro_id
ORDER BY p.id;
```

Compara cantidades y contenido, no solo que las tablas existan. Verifica también las claves en Adminer y que el ID generado de un nuevo registro no colisione. Haz esa última prueba solo en la base restaurada. Los resultados dependen de los datos que conservaste después del CRUD.

### Prueba adicional de funcionamiento

Solo en la base biblioteca_restaurada, ejecuta:

```sql
BEGIN;
INSERT INTO libros (titulo, autor)
VALUES ('Prueba de restauración', 'Autor de laboratorio')
RETURNING id, titulo;
ROLLBACK;
```

RETURNING debe mostrar un nuevo identificador y el título. ROLLBACK evita conservar la fila de prueba; las secuencias pueden avanzar aunque se revierta una transacción. Los huecos de identificadores son normales.

## 7. Desafío
Crea una credencial PostgreSQL adicional en n8n para biblioteca_restaurada, duplica un flujo de lectura con una ruta de webhook diferente y compara el catálogo con el original. No cambies la credencial del workflow anterior. El respaldo de PostgreSQL de la biblioteca no respalda los workflows ni las credenciales de n8n.

## Diagnóstico y criterios de revisión

| Síntoma | Qué revisar |
|---|---|
| no configuration file provided | Ubicación de compose.yaml |
| service postgres is not running | docker compose ps y estado del motor Docker |
| database already exists | Elegir otro nombre de destino vacío, sin borrar la base existente |
| permission denied | Usuario, acceso al archivo y permisos del servidor |
| duplicate key / foreign key | Destino no vacío, orden de carga o discrepancia entre esquema y datos |
| conteos distintos | Confirmar que no hubo escrituras entre respaldos y comparación |

Entrega o evidencia de práctica: tres archivos de respaldo (solo datos ficticios), comparación de ambas bases restauradas con la original y explicación breve de las diferencias entre esquema, datos y respaldo completo. Se considera logrado cuando ambas restauraciones terminan sin errores, coinciden las filas y se demuestra la integridad de las relaciones. No es suficiente una captura de la terminal sin verificar las tablas.

## Capturas reales y evidencias

Validación del 2 de diciembre: pg_dump generó los tres archivos; pg_restore reconstruyó biblioteca_restaurada con tres libros, dos préstamos, claves primarias y foránea. JOIN devolvió dos filas y una inserción transaccional generó ID 5 con ROLLBACK. La migración SQL en biblioteca_migrada terminó sin errores (COPY 3, COPY 2, setval 4 y 2). Pendiente: comprobación gráfica específica en biblioteca_migrada y captura de archivos de respaldo. Las capturas gráficas disponibles se muestran a continuación.

<!-- ANEXO EVIDENCIAS REALES 2026-12-02 -->

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/01-base-restaurada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 01. Base restaurada visible junto a la original."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/01-base-restaurada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 01" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 01. Base restaurada visible junto a la original.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/02-tablas-restauradas.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 02. Tablas recuperadas en biblioteca_restaurada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/02-tablas-restauradas.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 02" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 02. Tablas recuperadas en biblioteca_restaurada.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/03-estructura-libros-restaurada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 03. Identidad y clave primaria de libros restauradas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/03-estructura-libros-restaurada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 03" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 03. Identidad y clave primaria de libros restauradas.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/04-libros-restaurados.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 04. Tres registros de libros restaurados."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/04-libros-restaurados.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 04" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 04. Tres registros de libros restaurados.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/05-clave-foranea-restaurada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 05. Clave foránea de préstamos restaurada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/05-clave-foranea-restaurada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 05" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 05. Clave foránea de préstamos restaurada.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/06-prestamos-restaurados.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 06. Dos préstamos restaurados."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/06-prestamos-restaurados.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 06" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 06. Dos préstamos restaurados.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/07-tres-bases.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 07. Las tres bases existen en el mismo servidor PostgreSQL."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/07-tres-bases.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 07" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 07. Las tres bases existen en el mismo servidor PostgreSQL.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/08-join-restaurada.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 08. JOIN en biblioteca_restaurada: dos filas relacionadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/08-join-restaurada.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 08" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 08. JOIN en biblioteca_restaurada: dos filas relacionadas.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/09-secuencia-rollback.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 09. INSERT genera ID 5 y ROLLBACK revierte la fila de prueba en biblioteca_restaurada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/postgresql-respaldo-restauracion/09-secuencia-rollback.webp" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 09" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 09. INSERT genera ID 5 y ROLLBACK revierte la fila de prueba en biblioteca_restaurada.</figcaption></figure>
