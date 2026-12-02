# Respaldo, migración y restauración de PostgreSQL

**Guía 21 · Semana 4 · 2 de diciembre de 2026**

## Problema y objetivos
Un workflow puede funcionar correctamente y aun así perder su información si se elimina un volumen, falla una migración o se comete un error. Hoy respaldaremos la biblioteca de las guías 19 y 20, separaremos esquema y datos y comprobaremos la restauración en otra base. No es necesario instalar PostgreSQL fuera de Docker.

## 1. Preparar el laboratorio
Desde la misma carpeta de ayer, ejecuta:
```powershell
docker compose up -d
docker compose ps
docker compose exec -T postgres psql -U biblioteca -d biblioteca -c "SELECT * FROM libros ORDER BY id;"
docker compose exec -T postgres psql -U biblioteca -d biblioteca -c "SELECT * FROM prestamos ORDER BY id;"
```
Conserva los volúmenes. Si terminaste la colección CRUD, el libro temporal habrá sido eliminado. Para demostrar persistencia puedes crear un nuevo libro de prueba mediante Postman y conservarlo durante el respaldo.

## 2. Diferenciar esquema y datos
El esquema contiene las definiciones de tablas, tipos, claves primarias, claves foráneas y secuencias. Los datos son las filas. El respaldo completo incluye ambos. pg_dump produce un respaldo lógico consistente de una base; no incluye toda la configuración del servidor ni los workflows de n8n.

## 3. Crear los archivos de respaldo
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

## 4. Restaurar el respaldo completo en una base separada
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

## 7. Desafío
Crea una credencial PostgreSQL adicional en n8n para biblioteca_restaurada, duplica un flujo de lectura con una ruta de webhook diferente y compara el catálogo con el original. No cambies la credencial del workflow anterior. El respaldo de PostgreSQL de la biblioteca no respalda los workflows ni las credenciales de n8n.

## Capturas reales y evidencias
Pendientes de ejecución. Registrar: 01 estado inicial, 02 filas de libros y préstamos, 03 comandos pg_dump, 04 archivos generados, 05 schema.sql, 06 data.sql, 07 creación de base separada, 08 pg_restore, 09 tablas restauradas, 10 consulta JOIN comparada, 11 restauración SQL, 12 validación de secuencia. Colocar aquí las imágenes reales ampliables; no simular resultados.
