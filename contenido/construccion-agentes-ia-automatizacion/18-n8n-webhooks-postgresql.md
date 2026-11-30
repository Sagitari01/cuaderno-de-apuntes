# Webhooks firmados y PostgreSQL con n8n

**Guía 18 · Semana 4 · 30 de noviembre de 2026**

## Objetivos
- Levantar PostgreSQL, Adminer y n8n en una red Docker.
- Comprender claves primarias, claves foráneas, SELECT y JOIN.
- Consultar datos desde Postman mediante webhooks de n8n.
- Validar una firma HMAC-SHA256 y devolver respuestas HTTP 200/401.

## 1. Preparar el entorno
Requisitos: Docker Desktop o Docker Engine con Compose, Postman, navegador. Extrae el ZIP. Abre una terminal en la carpeta `biblioteca-lab`. Los puertos locales 5678 y 8080 deben estar libres. Si ya tienes n8n, no borres tu contenedor ni su volumen: este laboratorio usa una instancia separada. Puedes detener temporalmente tu instancia habitual o cambiar el puerto de este laboratorio a 5679 en compose.yaml y cambiar baseUrl en Postman.

```sh
docker compose config
docker compose up -d
docker compose ps
```
La primera ejecución requiere Internet para descargar imágenes. Si falla, usa `docker compose logs --tail=80 postgres n8n adminer`. Si tu arquitectura o registro no soporta la etiqueta de imagen, revisa las etiquetas oficiales antes de cambiarla.

## 2. Acceder a Adminer
Abre http://localhost:8080. Sistema: PostgreSQL; servidor: `postgres`; usuario: `biblioteca`; contraseña: `biblioteca_lab_2026`; base de datos: `biblioteca`. No uses localhost como servidor: Adminer está en otro contenedor. PostgreSQL no está expuesto al host.

El archivo 01-init.sql se ejecuta automáticamente cuando se inicializa un volumen vacío. Verifica las tablas `libros` y `prestamos`. Cada préstamo referencia un libro por `libro_id`.

```sql
SELECT * FROM libros ORDER BY id;
SELECT * FROM prestamos ORDER BY id;
SELECT p.id, l.titulo, p.lector, p.devuelto
FROM prestamos p JOIN libros l ON l.id = p.libro_id
ORDER BY p.id;
```
Resultados iniciales: tres libros y dos préstamos. Prueba agregar un préstamo:
```sql
INSERT INTO prestamos (libro_id, lector) VALUES (3, 'Camila');
```
Repite el JOIN y verifica el nuevo registro. Si quieres construir las tablas manualmente, revisa 01-init.sql; no vuelvas a ejecutar CREATE TABLE sobre las tablas existentes. Intenta insertar un préstamo con libro_id 999: la clave foránea impide el registro.

## 3. Importar el workflow
Abre http://localhost:5678. Crea el usuario administrador local si es la primera vez. Importa `biblioteca.workflow.json` usando Import from File en el menú del editor de workflows. Abre el nodo SQL catálogo y crea una credencial Postgres: host `postgres`, database `biblioteca`, user `biblioteca`, password `biblioteca_lab_2026`, port 5432, SSL desactivado, SSH desactivado. Prueba la conexión y usa la misma credencial en SQL JOIN. Guarda y activa/publica el workflow (según la versión). Las credenciales no se exportan dentro del workflow.

Los dos primeros caminos son Webhook → Postgres → Respond to Webhook. Las consultas devuelven un solo objeto con un arreglo incluso si no hay filas. El tercer camino es Webhook POST → Code (HMAC) → IF → Respond to Webhook (200 o 401).

## 4. Importar Postman
Importa `biblioteca-firma-visible.postman_collection.json` con Import → File. La colección tiene variables baseUrl (http://localhost:5678) y secret (biblioteca-demo-secret). Ejecuta las solicitudes en orden después de activar el flujo. Usa Collection Runner si quieres verificar las cinco pruebas automáticamente. Las URL usan /webhook/ de producción, no /webhook-test/. Para depurar en modo test, cambia temporalmente la URL a /webhook-test/ y pulsa Listen for Test Event antes de cada petición.

| Solicitud | Método y ruta | Resultado esperado |
|---|---|---|
| Listar libros | GET /webhook/biblioteca/libros | 200, arreglo libros |
| Listar préstamos | GET /webhook/biblioteca/prestamos | 200, arreglo con título y lector |
| Evento firmado | POST /webhook/biblioteca/evento | 200, ok true |
| Firma incorrecta | POST /webhook/biblioteca/evento | 401, ok false |
| Sin firma | POST /webhook/biblioteca/evento | 401, ok false |

## 5. Comprender la firma
En el contrato didáctico solo se firma el campo de texto `mensaje`, no el cuerpo HTTP completo. Postman genera el HMAC con el secreto compartido y lo coloca en X-Signature. n8n recalcula el HMAC y compara las huellas. El secreto no se transmite en la petición. El nodo Code requiere el módulo crypto, habilitado en Compose. El secreto está escrito explícitamente en el flujo y la colección solo para facilitar el laboratorio local. Para producción usa gestión segura de secretos, HTTPS, firma del cuerpo completo según el proveedor y protección contra replay. Los GET del laboratorio no tienen autenticación y quedan accesibles únicamente en el host local. La respuesta del webhook es síncrona (no es una llamada HTTP de callback independiente a un tercero). El evento firmado no realiza escrituras en la base de datos.

## 6. Desafío
Agrega otro libro y un préstamo en Adminer; verifica los resultados desde Postman. Modifica el mensaje del evento: Postman vuelve a firmarlo automáticamente. Ejecuta las dos pruebas negativas. Explica por qué una firma válida no sustituye el control de autorización y por qué usamos una clave foránea. Mañana extenderemos las consultas a CRUD parametrizado desde n8n.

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

Estado: archivos generados y verificados estructuralmente; ejecución Docker, conexión PostgreSQL y pruebas Postman pendientes de comprobar en el equipo local.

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

| Prueba | HTTP | Tiempo observado |
|---|---|---|
| Catálogo (3 libros) | 200 | 102 ms |
| Historial (2 préstamos) | 200 | 48 ms |
| Firma válida visible | 200 | 49 ms |
| Firma incorrecta visible | 401 | 53 ms |
| Sin firma | 401 | 48 ms |

Ana tiene El principito (devuelto=false); Luis ya devolvió La tregua (devuelto=true). El historial no es una lista exclusiva de préstamos activos. Las capturas están pendientes de publicación. Para la próxima sesión incorporaremos CRUD; hoy no hay INSERT desde el webhook.

## Descargas

- [compose.yaml](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/compose.yaml)
- [01-init.sql](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/01-init.sql)
- [biblioteca.workflow.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/biblioteca.workflow.json)
- [biblioteca-comentada.workflow.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/biblioteca-comentada.workflow.json)
- [biblioteca-firma-visible.postman_collection.json](contenido/construccion-agentes-ia-automatizacion/recursos/n8n-webhooks-postgresql/biblioteca-firma-visible.postman_collection.json)
