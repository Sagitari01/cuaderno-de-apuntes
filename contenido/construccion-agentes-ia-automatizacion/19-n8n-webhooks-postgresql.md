# Webhooks firmados y PostgreSQL con n8n

**Seguridad de la práctica:** la contraseña y el secreto HMAC visibles en los recursos son valores ficticios para un entorno local. No reutilizarlos. Antes de exportar un flujo de trabajo real, revisa credenciales, parámetros, cabeceras, datos de negocio, archivos y capturas.

**Apunte 19 · Semana 4 · 30 de noviembre de 2026**

## Objetivos
- Levantar PostgreSQL, Adminer y n8n en una red Docker.
- Comprender claves primarias, claves foráneas, SELECT y JOIN.
- Consultar datos desde Postman mediante webhooks de n8n.
- Validar una firma HMAC-SHA256 y devolver respuestas HTTP 200/401.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/01-archivos-laboratorio.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 01. Archivos originales del laboratorio. La colección definitiva usa firma visible."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/01-archivos-laboratorio.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 1" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 01. Archivos originales del laboratorio. La colección definitiva usa firma visible.</figcaption></figure>

## 1. Preparar el entorno
Requisitos: Docker Desktop o Docker Engine con Compose, Postman, navegador. Extrae el ZIP. Abre una terminal en la carpeta `biblioteca-lab`. Los puertos locales 5678 y 8080 deben estar libres. Si ya tienes n8n, no borres tu contenedor ni su volumen: este laboratorio usa una instancia separada. Puedes detener temporalmente tu instancia habitual o cambiar el puerto de este laboratorio a 5679 en compose.yaml y cambiar baseUrl en Postman.

```sh
docker compose config
docker compose up -d
docker compose ps
```
La primera ejecución requiere Internet para descargar imágenes. Si falla, usa `docker compose logs --tail=80 postgres n8n adminer`. Si tu arquitectura o registro no soporta la etiqueta de imagen, revisa las etiquetas oficiales antes de cambiarla.

En el equipo de la prueba hubo dos problemas iniciales: Docker Desktop no había iniciado su motor y la etiqueta `n8nio/n8n:1.122.0` no estaba disponible. Se corrigió usando `docker.n8n.io/n8nio/n8n:stable` y se comprobó el estado de los tres contenedores. `stable` es una etiqueta variable, no una versión fijada.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/02-error-imagen-n8n.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 02. Durante la prueba inicial el motor no estaba listo y después falló la etiqueta n8nio/n8n:1.122.0. No era un error de SQL."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/02-error-imagen-n8n.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 2" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 02. Durante la prueba inicial el motor no estaba listo y después falló la etiqueta n8nio/n8n:1.122.0. No era un error de SQL.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/03-contenedores-operativos.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 03. Los tres servicios están Up; PostgreSQL indica Healthy, es decir, respondió a su comprobación de disponibilidad."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/03-contenedores-operativos.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 3" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 03. Los tres servicios están Up; PostgreSQL indica Healthy, es decir, respondió a su comprobación de disponibilidad.</figcaption></figure>

### Antes de continuar: base de negocio y versiones

Consulta [SQL básico y avanzado](#/c/construccion-agentes-ia-automatizacion/sql-postgresql-supabase), especialmente SELECT y relaciones, y [Docker Compose: sintaxis y valores](#/c/construccion-agentes-ia-automatizacion/docker-referencia) si todavía no conoces YAML. Este laboratorio usa PostgreSQL para los datos de negocio; el almacenamiento de n8n es independiente. Comprueba `docker compose ps`, `docker compose port n8n 5678` y `docker compose port adminer 8080` antes de seguir. Si cambias un puerto publicado, adapta todas las URL del navegador y Postman, no la conexión interna `postgres:5432`. Las etiquetas de imagen pueden cambiar; registra `docker compose images` y las versiones instaladas.

## 2. Acceder a Adminer
Abre http://localhost:8080. Sistema: PostgreSQL; servidor: `postgres`; usuario: `biblioteca`; contraseña: `biblioteca_lab_2026`; base de datos: `biblioteca`. No uses localhost como servidor: Adminer está en otro contenedor. PostgreSQL no está expuesto al host.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/04-login-adminer.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 04. Formulario de inicio de sesión: el motor predeterminado MySQL debe cambiarse a PostgreSQL."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/04-login-adminer.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 4" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 04. Formulario de inicio de sesión: el motor predeterminado MySQL debe cambiarse a PostgreSQL.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/05-conexion-postgresql.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 05. Conexión exitosa a PostgreSQL 16.16. Selecciona la base biblioteca."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/05-conexion-postgresql.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 5" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 05. Conexión exitosa a PostgreSQL 16.16. Selecciona la base biblioteca.</figcaption></figure>

El archivo 01-init.sql se ejecuta automáticamente cuando se inicializa un volumen vacío. Verifica las tablas `libros` y `prestamos`. Cada préstamo referencia un libro por `libro_id`.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/06-tablas-esquema-public.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 06. En el esquema public aparecen libros y prestamos, creadas por el script inicial."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/06-tablas-esquema-public.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 6" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 06. En el esquema public aparecen libros y prestamos, creadas por el script inicial.</figcaption></figure>

```sql
SELECT * FROM libros ORDER BY id;
SELECT * FROM prestamos ORDER BY id;
SELECT p.id, l.titulo, p.lector, p.devuelto
FROM prestamos p JOIN libros l ON l.id = p.libro_id
ORDER BY p.id;
```
Resultados iniciales: tres libros y dos préstamos. En esta sesión solo consultamos los datos: `INNER JOIN` relaciona cada préstamo con su libro y deja fuera los libros sin préstamos. La próxima sesión abordará las escrituras mediante CRUD.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/07-consulta-libros.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 07. Tres libros iniciales: El principito, La tregua y Sub terra."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/07-consulta-libros.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 7" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 07. Tres libros iniciales: El principito, La tregua y Sub terra.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/08-consulta-prestamos.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 08. Dos préstamos: Ana y Luis. En esta interfaz el booleano falso aparece vacío y el verdadero como 1."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/08-consulta-prestamos.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 8" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 08. Dos préstamos: Ana y Luis. En esta interfaz el booleano falso aparece vacío y el verdadero como 1.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/09-consulta-inner-join.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 09. Dos filas relacionadas con el título y lector. El libro Sub terra no aparece porque no tiene préstamo."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/09-consulta-inner-join.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 9" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 09. Dos filas relacionadas con el título y lector. El libro Sub terra no aparece porque no tiene préstamo.</figcaption></figure>

## 3. Importar el workflow
Abre http://localhost:5678. Crea el usuario administrador local si es la primera vez. Importa `biblioteca.workflow.json` usando Import from File en el menú del editor de workflows. Abre el nodo SQL catálogo y crea una credencial Postgres: host `postgres`, database `biblioteca`, user `biblioteca`, password `biblioteca_lab_2026`, port 5432, SSL desactivado, SSH desactivado. Prueba la conexión y usa la misma credencial en SQL JOIN. Guarda y activa/publica el workflow (según la versión). Las credenciales no se exportan dentro del workflow.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/10-editor-n8n.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 10. Editor vacío de n8n. Abre el menú de tres puntos junto a My workflow."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/10-editor-n8n.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 10" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 10. Editor vacío de n8n. Abre el menú de tres puntos junto a My workflow.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/11-workflow-importado.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 11. Workflow importado: tres rutas y once nodos. Las alertas de PostgreSQL indican que faltan credenciales."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/11-workflow-importado.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 11" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 11. Workflow importado: tres rutas y once nodos. Las alertas de PostgreSQL indican que faltan credenciales.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/12-seleccion-credencial.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 12. Selector de credencial PostgreSQL. Si ya existe Postgres account, selecciónala."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/12-seleccion-credencial.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 12" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 12. Selector de credencial PostgreSQL. Si ya existe Postgres account, selecciónala.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/13-conexion-n8n-postgresql.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 13. Connection tested successfully confirma acceso a la base desde n8n. La contraseña está enmascarada."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/13-conexion-n8n-postgresql.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 13" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 13. Connection tested successfully confirma acceso a la base desde n8n. La contraseña está enmascarada.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/14-configuracion-sql-join.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 14. SQL JOIN utiliza Execute Query y una consulta que devuelve un arreglo JSON."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/14-configuracion-sql-join.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 14" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 14. SQL JOIN utiliza Execute Query y una consulta que devuelve un arreglo JSON.</figcaption></figure>

Los dos primeros caminos son Webhook → Postgres → Respond to Webhook. Las consultas devuelven un solo objeto con un arreglo incluso si no hay filas. El tercer camino es Webhook POST → Code (HMAC) → IF → Respond to Webhook (200 o 401).

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/16-workflow-publicado.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 16. Workflow publicado. Los nodos PostgreSQL ya no presentan advertencias."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/16-workflow-publicado.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 16" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 16. Workflow publicado. Los nodos PostgreSQL ya no presentan advertencias.</figcaption></figure>

## 4. Importar Postman
Importa `biblioteca-firma-visible.postman_collection.json` con Import → File. La colección tiene variables baseUrl (http://localhost:5678) y secret (biblioteca-demo-secret). Ejecuta las solicitudes en orden después de activar el flujo. Usa Collection Runner si quieres verificar las cinco pruebas automáticamente. Las URL usan /webhook/ de producción, no /webhook-test/. Para depurar en modo test, cambia temporalmente la URL a /webhook-test/ y pulsa Listen for Test Event antes de cada petición.

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/15-coleccion-postman.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 15. Colección original con cinco solicitudes; la definitiva conserva las mismas cinco y muestra la firma en Headers."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/15-coleccion-postman.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 15" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 15. Colección original con cinco solicitudes; la definitiva conserva las mismas cinco y muestra la firma en Headers.</figcaption></figure>

| Solicitud | Método y ruta | Resultado esperado |
|---|---|---|
| Listar libros | GET /webhook/biblioteca/libros | 200, arreglo libros |
| Listar préstamos | GET /webhook/biblioteca/prestamos | 200, arreglo con título y lector |
| Evento firmado | POST /webhook/biblioteca/evento | 200, ok true |
| Firma incorrecta | POST /webhook/biblioteca/evento | 401, ok false |
| Sin firma | POST /webhook/biblioteca/evento | 401, ok false |

### Consultas reales desde Postman

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/17-postman-listar-libros.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 17. GET /webhook/biblioteca/libros devuelve 200 OK, tres libros y un tiempo observado de 102 ms."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/17-postman-listar-libros.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 17" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 17. GET /webhook/biblioteca/libros devuelve 200 OK, tres libros y un tiempo observado de 102 ms.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/18-postman-prestamos-join.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 18. GET /webhook/biblioteca/prestamos devuelve 200 OK en 48 ms. Se muestran título, lector, fecha y estado booleano."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/18-postman-prestamos-join.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 18" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 18. GET /webhook/biblioteca/prestamos devuelve 200 OK en 48 ms. Se muestran título, lector, fecha y estado booleano.</figcaption></figure>

## 5. Comprender la firma

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/entender-firma.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/entender-firma.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Emisor calcula HMAC con secreto local, envía contenido y firma; receptor recalcula, compara y acepta o rechaza."></a><figcaption>Lámina didáctica propia. El secreto no viaja. En este ejercicio se firma solo mensaje; en producción sigue el contrato del proveedor y comprueba vigencia y repeticiones. <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/entender-firma.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>
En el contrato didáctico solo se firma el campo de texto `mensaje`, no el cuerpo HTTP completo. Postman genera el HMAC con el secreto compartido y lo coloca en X-Signature. n8n recalcula el HMAC y compara las huellas. El secreto no se transmite en la petición. El nodo Code requiere el módulo crypto, habilitado en Compose. El secreto está escrito explícitamente en el flujo y la colección solo para facilitar el laboratorio local. Para producción usa gestión segura de secretos, HTTPS, firma del cuerpo completo según el proveedor y protección contra replay. Los GET del laboratorio no tienen autenticación y quedan accesibles únicamente en el host local. La respuesta del webhook es síncrona (no es una llamada HTTP de callback independiente a un tercero). El evento firmado no realiza escrituras en la base de datos.

### Autenticidad no significa vigencia

Una firma HMAC válida demuestra que el mensaje firmado coincide y que quien la generó conoce el secreto. No demuestra que el evento sea reciente ni que no haya sido enviado antes. Si en producción un evento dispara una escritura, añade un identificador único, una política de vigencia (por ejemplo timestamp con tolerancia definida) y control de repeticiones persistente. En esta práctica el evento firmado no escribe en PostgreSQL y no implementa esa protección. Como ejercicio de diseño, describe qué ocurriría si llega dos veces el mismo identificador; compara con los tickets del [Apunte 29](#/c/construccion-agentes-ia-automatizacion/n8n-rag-biblioteca).

### Generar la firma visible en Postman

En la solicitud 03, abre Scripts → Pre-request y utiliza el siguiente código JavaScript. Se calcula la firma del campo `mensaje` con el secreto de la colección y se guarda en la variable `firma_hmac`.

```javascript
const CryptoJS = require('crypto-js');
const body = JSON.parse(pm.request.body.raw);
const secret = pm.collectionVariables.get('secret');
const firma = CryptoJS.HmacSHA256(body.mensaje, secret).toString(CryptoJS.enc.Hex);
pm.collectionVariables.set('firma_hmac', firma);
```

En Headers, establece `X-Signature` con el valor `{{firma_hmac}}`. En la solicitud 04, se envían 64 ceros; en la 05, se omite la cabecera.

## 6. Desafío
Consulta los libros y préstamos en Adminer; compara los resultados con Postman. Modifica el mensaje del evento: Postman vuelve a firmarlo automáticamente. Ejecuta las dos pruebas negativas. Explica por qué una firma válida no sustituye el control de autorización y por qué usamos una clave foránea. Mañana extenderemos las consultas a CRUD parametrizado desde n8n.

## 7. Detener sin perder datos
```sh
docker compose down
```
Los volúmenes conservan datos. No uses `down -v` salvo que quieras borrar intencionalmente todas las tablas y workflows de este laboratorio. Para reiniciar, ejecuta `docker compose up -d`.

## Diagnóstico
- 404: activar/publicar workflow y comprobar que la URL usa /webhook/.
- Error de conexión SQL: comprobar host postgres, credencial y estado saludable de contenedor.
- Puerto ocupado: cambiar el puerto publicado en compose.yaml y actualizar baseUrl.
- Error Cannot find module crypto: revisar NODE_FUNCTION_ALLOW_BUILTIN y que se use el contenedor del laboratorio.
- Error en firma: confirmar secreto idéntico y script de pre-request. Si la versión de Postman no admite crypto-js, utilizar su API Web Crypto equivalente o actualizar el script.

## Referencias
- https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/
- https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.respondtowebhook/
- https://docs.n8n.io/integrations/builtin/app-nodes/n8n-nodes-base.postgres/

Estado: la ejecución original de Docker, conexión PostgreSQL y cinco pruebas Postman fueron comprobadas en el equipo del laboratorio. El workflow comentado se ofrece como variante didáctica; falta volver a ejecutarlo.

## Explicación individual de los nodos

1. **Consultar catálogo:** Recibe GET /biblioteca/libros.
2. **SQL catálogo:** Consulta PostgreSQL y agrupa los libros en JSON.
3. **Responder catálogo:** Devuelve HTTP 200 con el catálogo.
4. **Consultar préstamos:** Recibe GET /biblioteca/prestamos.
5. **SQL JOIN:** Relaciona préstamos y libros mediante JOIN.
6. **Responder préstamos:** Devuelve el historial, incluidos los devueltos.
7. **Evento firmado:** Recibe el evento POST y sus cabeceras.
8. **Validar HMAC:** Calcula HMAC del campo mensaje y compara las firmas.
9. **Firma válida:** Decide a partir del booleano valido.
10. **Callback aceptado:** Confirma recepción; no inserta préstamos.
11. **Rechazar firma:** Devuelve HTTP 401 si falta la firma o no coincide.

## JavaScript paso a paso

El secreto es un valor de laboratorio compartido por Postman y n8n. Postman firma el campo mensaje y envía la firma en X-Signature. n8n vuelve a calcularla. No se solicita ni se registra un préstamo; el POST solo recibe una notificación. `createHmac` prepara el algoritmo y la clave, `update` incorpora el texto UTF-8, `digest` convierte el resultado a hexadecimal. La expresión regular exige 64 caracteres hexadecimales; Buffer convierte las firmas a bytes y timingSafeEqual las compara. El nodo IF lee `valido` y decide la ruta. La versión comentada conserva la salida original y todavía requiere una prueba real en n8n.

```javascript
// 1. Importar la biblioteca criptográfica de Node.js.
const crypto = require("crypto");

// 2. Recuperar los datos de la petición.
const body = $json.body;
const headers = $json.headers;
let firmaRecibida = "";
if (headers["x-signature"]) {
    firmaRecibida = String(headers["x-signature"]);
} else {
    firmaRecibida = "";
}

// 3. Validar que mensaje sea un texto no vacío.
let mensajeValido = false;
if (body !== undefined && body !== null) {
    if (typeof body.mensaje === "string") {
        if (body.mensaje.length > 0) {
            mensajeValido = true;
        }
    }
}

// 4. Preparar el mensaje y el secreto compartido.
const algoritmo = "sha256";
const secreto = "biblioteca-demo-secret";
let mensaje = "";
if (mensajeValido === true) {
    mensaje = body.mensaje;
} else {
    mensaje = "";
}

// 5. Generar la firma esperada.
const generadorHMAC = crypto.createHmac(algoritmo, secreto);
generadorHMAC.update(mensaje, "utf8");
const firmaEsperada = generadorHMAC.digest("hex");

// 6. Verificar el formato antes de comparar bytes.
const patronFirma = /^[a-f0-9]{64}$/;
const formatoCorrecto = patronFirma.test(firmaRecibida);
let firmaValida = false;
if (mensajeValido === true) {
    if (formatoCorrecto === true) {
        const bufferRecibido = Buffer.from(firmaRecibida, "hex");
        const bufferEsperado = Buffer.from(firmaEsperada, "hex");
        if (bufferRecibido.length === bufferEsperado.length) {
            if (crypto.timingSafeEqual(bufferRecibido, bufferEsperado)) {
                firmaValida = true;
            } else {
                firmaValida = false;
            }
        }
    }
}

// 7. Preparar la salida para el nodo IF.
let mensajeSalida = null;
if (firmaValida === true) {
    mensajeSalida = body.mensaje;
} else {
    mensajeSalida = null;
}
const resultado = { valido: firmaValida, mensaje: mensajeSalida };
return [{ json: resultado }];
```

### Código original probado

```javascript
const crypto = require('crypto');
const body = $json.body;
const signature = String($json.headers['x-signature'] || '');
// Contrato didáctico: firmar únicamente el campo mensaje (texto UTF-8).
const validBody = typeof body?.mensaje === 'string' && body.mensaje.length > 0;
const expected = crypto.createHmac('sha256', 'biblioteca-demo-secret').update(validBody ? body.mensaje : '', 'utf8').digest('hex');
const valid = validBody && /^[a-f0-9]{64}$/.test(signature) && crypto.timingSafeEqual(Buffer.from(signature,'hex'),Buffer.from(expected,'hex'));
return [{json:{valido:valid,mensaje:valid ? body.mensaje : null}}];
```

## Evidencias y resultados comprobados

### Primera colección: validar el comportamiento

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/19-postman-firma-valida.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 19. Firma válida: 200 OK en 127 ms y ok true."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/19-postman-firma-valida.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 19" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 19. Firma válida: 200 OK en 127 ms y ok true.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/21-postman-firma-incorrecta.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 21. Firma incorrecta: 401 Unauthorized en 51 ms y ok false."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/21-postman-firma-incorrecta.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 21" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 21. Firma incorrecta: 401 Unauthorized en 51 ms y ok false.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/20-postman-sin-firma.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 20. Sin firma: 401 Unauthorized en 44 ms. El rechazo es el resultado correcto."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/20-postman-sin-firma.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 20" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 20. Sin firma: 401 Unauthorized en 44 ms. El rechazo es el resultado correcto.</figcaption></figure>

### Colección definitiva: verificar las cabeceras

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/22-header-firma-antes-de-ejecutar.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 22. Variable sin calcular antes del envío."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/22-header-firma-antes-de-ejecutar.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 22" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 22. Variable sin calcular antes del envío.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/23-postman-header-firma-valida.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 23. Firma visible como referencia de variable, 200 OK en 49 ms y dos pruebas automáticas aprobadas. La captura no muestra el valor hexadecimal expandido."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/23-postman-header-firma-valida.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 23" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 23. Firma visible como referencia de variable, 200 OK en 49 ms y dos pruebas automáticas aprobadas. La captura no muestra el valor hexadecimal expandido.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/24-postman-header-firma-incorrecta.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 24. La firma incorrecta se muestra en Headers; 401 en 53 ms y 2/2 pruebas aprobadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/24-postman-header-firma-incorrecta.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 24" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 24. La firma incorrecta se muestra en Headers; 401 en 53 ms y 2/2 pruebas aprobadas.</figcaption></figure>

<figure class="lamina-apunte" style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/25-postman-header-sin-firma.png" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="Captura 25. Ausencia de X-Signature; 401 en 48 ms y 2/2 pruebas aprobadas."><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/n8n-webhooks-postgresql/25-postman-header-sin-firma.png" target="_blank" rel="noopener noreferrer" aria-label="Ampliar captura 25" style="position:absolute;right:8px;top:8px;padding:4px 8px;background:var(--color-bg);border:1px solid var(--color-divider);font-size:13px">Ampliar ↗</a><figcaption>Captura 25. Ausencia de X-Signature; 401 en 48 ms y 2/2 pruebas aprobadas.</figcaption></figure>



| Prueba | HTTP | Tiempo observado |
|---|---|---|
| Catálogo (3 libros) | 200 | 102 ms |
| Historial (2 préstamos) | 200 | 48 ms |
| Firma válida visible | 200 | 49 ms |
| Firma incorrecta visible | 401 | 53 ms |
| Sin firma | 401 | 48 ms |

Ana tiene El principito (devuelto=false); Luis ya devolvió La tregua (devuelto=true). El historial no es una lista exclusiva de préstamos activos. Las 25 capturas corresponden al laboratorio real; pulsa Ampliar para revisar cada una en su tamaño original. Para la próxima sesión incorporaremos CRUD; hoy no hay INSERT desde el webhook.

## Descargas

- [compose.yaml](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/compose.yaml)
- [01-init.sql](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/01-init.sql)
- [biblioteca.workflow.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/biblioteca.workflow.json)
- [biblioteca-comentada.workflow.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/biblioteca-comentada.workflow.json)
- [biblioteca-firma-visible.postman_collection.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/biblioteca-firma-visible.postman_collection.json)
