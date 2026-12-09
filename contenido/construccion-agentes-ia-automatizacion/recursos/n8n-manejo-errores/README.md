# Biblioteca: manejo de errores en n8n

Paquete para reproducir el ejemplo del apunte «Cómo manejar errores y leer ejecuciones en n8n».
Una biblioteca ficticia consulta la disponibilidad de un libro en un catálogo que puede fallar. El workflow
reintenta, continúa con una contingencia o detiene la ejecución y registra el incidente.
Todos los títulos y datos son ficticios. No se necesitan credenciales ni servicios externos.

Probado con **n8n 2.44.6** y Docker Compose. En otras versiones los nombres de los botones pueden cambiar.

## Qué incluye

| Archivo | Para qué sirve |
| --- | --- |
| `compose.yaml` | Levanta n8n y el simulador del catálogo en la misma red de Docker. |
| `simulador_catalogo.py` | Servicio HTTP que responde 200 o 503 según el escenario. Usa solo la biblioteca estándar de Python. |
| `biblioteca-manejo-errores-principal.json` | Workflow **Biblioteca \| Consulta resiliente del catálogo**. |
| `biblioteca-error-workflow.json` | Workflow **Biblioteca \| Registro de incidentes** (Error Workflow). |
| `datos-prueba/` | Un JSON de entrada por escenario. |
| `probar_escenarios.py` | Envía los cinco casos y compara con los resultados esperados. |
| `biblioteca-manejo-errores.postman_collection.json` | Colección de Postman con los cinco casos, pruebas automáticas y consultas al simulador. |

El simulador forma parte del paquete: arranca solo con `docker compose up`. No tienes que crearlo ni construirlo.

## Puesta en marcha

1. Abre una terminal en esta carpeta y ejecuta `docker compose up -d`.
   Si un puerto está ocupado, crea o actualiza el archivo `.env` de esta carpeta antes de levantar el entorno: `N8N_PUERTO=5679` y/o `CATALOGO_PUERTO=8082` (solo si necesitas cambiar ese puerto). Ejecuta `docker compose up -d`, `docker compose port n8n 5678` y `docker compose port catalogo 8080`. Anota los dos puertos publicados. No cambies los puertos internos.
2. Abre n8n en `http://localhost:5678` (o el puerto publicado que anotaste) y crea tu cuenta local la primera vez.
3. En **Workflows** crea un workflow vacío, abre el menú `...`, elige **Import > From file** y selecciona
   `biblioteca-manejo-errores-principal.json`. Guarda con `Ctrl+S`. Repite con `biblioteca-error-workflow.json`.
4. Abre **Biblioteca | Registro de incidentes**, pulsa **Publish**, escribe un nombre de versión y confirma.
   El manejador debe estar publicado para aparecer en la lista del paso siguiente.
5. Abre **Biblioteca | Consulta resiliente del catálogo**. En el menú `...` elige **Settings**, en
   **Error Workflow** selecciona **Biblioteca | Registro de incidentes** y pulsa **Save**.
6. Pulsa **Publish** en el workflow principal.
7. Prueba los escenarios con el script (necesita Python 3) o con Postman:
   `python3 probar_escenarios.py http://localhost:5678/webhook/consulta-disponibilidad http://localhost:8081`
   Sustituye 5678 y 8081 por los puertos del host elegidos. Haz lo mismo en las variables `n8n_url` y `simulador_url` de Postman y las consultas manuales de este README.
   Si no tienes Python, usa `docker compose --profile pruebas run --rm pruebas` (ver «Probar sin Python») o Postman.

El webhook de producción es el que muestra el nodo **Recibir consulta** en la pestaña **Production URL**.
La **Test URL** solo funciona mientras el editor escucha un evento y no dispara el Error Workflow.

## Resultados esperados

| Caso | Entrada | Respuesta del webhook | Peticiones que recibe el simulador |
| --- | --- | --- | --- |
| `01-exito.json` | exito | 200, `estado: confirmado`, `disponibles: 3` | 200 |
| `02-temporal.json` | temporal | 200, `confirmado`, `disponibles: 6` | 503, 200 |
| `03-caida-opcional.json` | caida, opcional | 200, `estado: degradado`, `disponibles: null` | 503, 503, 503 |
| `04-caida-obligatoria.json` | caida, obligatoria | 503, `estado: error`. La ejecución queda fallida y el manejador registra el incidente | 503, 503, 503 |
| `05-sin-stock.json` | sin_stock | 200, `confirmado`, `disponibles: 0` | 200 |

Para revisar a mano un caso: `curl -X POST URL -H "Content-Type: application/json" -d @datos-prueba/01-exito.json`.
Las peticiones recibidas por el simulador se leen en `http://localhost:8081/intentos?solicitud_id=LIB-201`
y todas en `http://localhost:8081/registro`. `http://localhost:8081/reiniciar` borra los contadores.

El escenario `temporal` falla en las peticiones impares de cada solicitud. Si repites el mismo `solicitud_id`
sin reiniciar el simulador, la secuencia sigue alternando: usa otro identificador o reinicia.

## Si ya tienes n8n instalado

El nodo **Consultar catálogo** llama a `http://catalogo:8080/disponibilidad`. Ese nombre solo existe dentro de la red
del `compose.yaml` de este paquete. Elige una de estas opciones:

1. **Usar el compose del paquete** (recomendado). Es lo que describe la puesta en marcha.
2. **Conectar el simulador a la red de tu n8n.** Levanta solo el simulador con `docker compose up -d catalogo` y
   ejecuta `docker network connect --alias catalogo NOMBRE_DE_LA_RED NOMBRE_DEL_CONTENEDOR_DEL_SIMULADOR`.
   Averigua los nombres con `docker network ls` y `docker ps`. No cambias nada en el workflow.
3. **Ejecutar el simulador fuera de Docker** con `python3 simulador_catalogo.py` (escucha en el puerto 8080;
   usa `PUERTO=8081` para cambiarlo). Entonces cambia la URL del nodo **Consultar catálogo**:
   si tu n8n está instalado sin Docker, `http://localhost:8081/disponibilidad`; si tu n8n está en Docker, usa
   `http://host.docker.internal:8081/disponibilidad`. En Linux ese nombre solo existe si agregas
   `extra_hosts: ["host.docker.internal:host-gateway"]` al servicio de n8n y tu cortafuegos permite la conexión.
   En un equipo de prueba con Linux el nombre se resolvió, pero el cortafuegos bloqueó la conexión, así que prefiere
   las opciones 1 y 2.

`localhost` dentro de un contenedor apunta al propio contenedor, no a tu computador.

## Probar con Postman

Importa `biblioteca-manejo-errores.postman_collection.json` con **Import** y revisa las variables de la colección:
`n8n_url` (por defecto `http://localhost:5678`) y `simulador_url` (por defecto `http://localhost:8081`). Postman corre
en tu computador, por eso usa `localhost` y los puertos publicados, no los nombres `n8n` ni `catalogo`.

Ejecuta en orden: **0. Preparar** (reinicia el simulador), **1. Casos de prueba** (cinco `POST` al webhook de n8n)
y **2. Qué pasó en el simulador** (`GET` a `/intentos` y `/registro`). Cada request trae una prueba automática en
**Scripts > Post-response** que se ve en **Test Results**. Con **Run collection** corres todo de una vez.

## Probar sin Python

Si `python3` no existe en tu equipo (es habitual en Windows), el `compose.yaml` incluye un servicio `pruebas` que ejecuta
el script dentro de Docker. Desde esta carpeta, en cualquier terminal:

```
docker compose --profile pruebas run --rm pruebas
```

Usa la red de Docker, así que no depende de los puertos publicados. Necesita los dos workflows ya importados,
vinculados y publicados (pasos 4 a 6). Debe terminar con «Todos los escenarios coinciden».

## El simulador y sus rutas

`simulador_catalogo.py` hace de catálogo: responde sobre los seis libros ficticios, falla a propósito según el campo
`escenario` y cuenta las peticiones de cada solicitud. Todas las rutas son `GET`:

| Ruta | Qué hace |
| --- | --- |
| `/disponibilidad?solicitud_id=...&titulo=...&escenario=...` | La que usa n8n. `200` con el libro, `503` en los escenarios de falla, `404` si el título no existe, `400` si faltan datos. |
| `/intentos?solicitud_id=LIB-202` | Peticiones recibidas por esa solicitud y qué respondió el simulador en cada una. |
| `/registro` | Todas las peticiones recibidas, con su hora. |
| `/reiniciar` | Borra contadores y registro. |
| `/salud` | Comprueba que está activo. |

Para ver las peticiones en vivo: `docker compose logs -f catalogo`.

## Problemas frecuentes

| Síntoma | Causa probable | Qué hacer |
| --- | --- | --- |
| `404 The requested webhook "POST consulta-disponibilidad" is not registered` | El workflow principal no está publicado o usaste la Test URL. | Publica el workflow y usa la Production URL. Si acabas de publicar, espera unos segundos. |
| El manejador aparece en gris en la lista de **Error Workflow** | No está publicado. | Publica **Registro de incidentes** y vuelve a abrir **Settings**. |
| No aparece ninguna ejecución del manejador | El vínculo no se guardó, o ejecutaste el flujo a mano desde el editor. | Revisa **Settings** del principal y prueba por la Production URL. |
| `ECONNREFUSED` o `ENOTFOUND` en **Consultar catálogo** | n8n no encuentra el simulador. | Revisa la URL del nodo y la sección anterior. |
| `python3` no se reconoce | No hay Python instalado. | Usa «Probar sin Python» o Postman. |
| `probar_escenarios.py` marca `FALLA` en `temporal` | El simulador ya había recibido peticiones con ese identificador. | El script reinicia el simulador al empezar. Si lo ejecutas dos veces seguidas, reinicia a mano con `/reiniciar`. |
| El puerto ya está ocupado | Otro servicio usa el 5678 o el 8081. | Define `N8N_PUERTO` y `CATALOGO_PUERTO` al ejecutar `docker compose up -d`. |

## Limpieza

`docker compose down -v` detiene los contenedores y borra la red y los datos de n8n creados por este paquete.
