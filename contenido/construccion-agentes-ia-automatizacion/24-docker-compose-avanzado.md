# Docker Compose avanzado: servicios, redes y base de datos de n8n

**Semana 4 · Apunte 24 · Laboratorio Biblioteca**

## 1. ¿Qué problema resolvemos?

Modificar la infraestructura de un sistema de automatización sin perder sus datos ni sus flujos. Hoy no crearemos otro workflow: usaremos el CRUD existente como prueba de integración. Al terminar podrás interpretar el Compose, distinguir las dos bases de datos, parametrizar dos ajustes y verificar que todo sigue operativo.

Requisitos: Docker Desktop, el proyecto Biblioteca de los apuntes anteriores, Adminer, n8n y la colección CRUD de Postman. Conserva el proyecto y sus volúmenes; no crees un proyecto con otro nombre.

## 2. Arquitectura y servicios

<figure class="lamina-apunte" style="max-width:1000px;margin:18px auto 24px"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/puertos-y-responsabilidades.webp" target="_blank" rel="noopener noreferrer"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/puertos-y-responsabilidades.webp" style="display:block;width:100%;height:auto;border:1px solid #d4d9e1" loading="lazy" alt="El navegador usa localhost:5678 y localhost:8081; n8n y Adminer consultan postgres:5432 dentro de Compose; SQLite conserva datos de n8n."></a><figcaption>Lámina didáctica propia. El Compose base puede publicar Adminer en 8080; el ejemplo modificado usa 8081. SQLite y PostgreSQL de negocio tienen responsabilidades distintas; otra opción es PostgreSQL como almacenamiento separado de n8n. <a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/puertos-y-responsabilidades.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen</a>.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-arquitectura.webp" alt="Arquitectura final del laboratorio. La red real observada se llama biblioteca-lab_default." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-arquitectura.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Arquitectura final del laboratorio. La red real observada se llama biblioteca-lab_default.</figcaption></figure>

| Servicio | Responsabilidad | Acceso |
|---|---|---|
| postgres | Datos de libros y préstamos | postgres:5432 desde la red de Compose |
| adminer | Interfaz para consultar y administrar PostgreSQL | http://localhost:8081 (antes 8080) |
| n8n | Ejecutar y administrar automatizaciones | http://localhost:5678 |

Un servicio es una definición; Compose crea los contenedores correspondientes. `localhost` dentro de n8n identifica al propio contenedor, no al equipo Windows ni a PostgreSQL. Usa `postgres` como nombre de servidor: Docker resuelve el nombre dentro de la red compartida. La IP interna observada de n8n fue 172.20.0.3, pero puede cambiar tras recrearlo. El puerto 5432 no se publica en el host. La red no implica aislamiento absoluto frente a todos los procesos del host.

## 3. Dependencias y comprobación de disponibilidad

```yaml
healthcheck:
  test: [CMD-SHELL, 'pg_isready -U biblioteca -d biblioteca']
  interval: 5s
  timeout: 5s
  retries: 20
```

`pg_isready` comprueba si PostgreSQL acepta conexiones; no verifica todas las tablas ni toda la lógica de negocio. `interval` es la frecuencia, `timeout` el límite de cada intento y `retries` la cantidad de fallos consecutivos antes de marcarlo unhealthy.

```yaml
depends_on:
  postgres:
    condition: service_healthy
```

Adminer y n8n esperan que PostgreSQL pase su healthcheck al iniciar con Compose. Una dependencia corta solo expresa orden de inicio, no disponibilidad. Un fallo posterior de salud no reinicia por sí solo los dependientes. La política de reinicio se refiere a la salida del contenedor, no a la salud de la aplicación.

## 4. Dos bases de datos, dos responsabilidades

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-persistencia.webp" alt="Modelo conceptual de persistencia. En la prueba real solo se recrearon Adminer y n8n; PostgreSQL conservó su contenedor." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-persistencia.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Modelo conceptual de persistencia. En la prueba real solo se recrearon Adminer y n8n; PostgreSQL conservó su contenedor.</figcaption></figure>

| | SQLite interna de n8n | PostgreSQL de Biblioteca |
|---|---|---|
| Guarda | Workflows, credenciales cifradas, ejecuciones y configuración de la instancia | Tablas libros y prestamos |
| Ubicación | /home/node/.n8n/database.sqlite | /var/lib/postgresql/data |
| Volumen | n8ndata | pgdata |

Los archivos `database.sqlite-wal` y `database.sqlite-shm` pertenecen al funcionamiento de SQLite en modo WAL. No los borres ni copies únicamente la base activa como estrategia de respaldo. Conserva también la clave de cifrado de n8n y realiza respaldos consistentes.

En instalaciones propias, n8n permite usar PostgreSQL como base interna configurando `DB_TYPE=postgresdb` y los parámetros `DB_POSTGRESDB_HOST`, `DB_POSTGRESDB_PORT`, `DB_POSTGRESDB_DATABASE`, `DB_POSTGRESDB_USER` y `DB_POSTGRESDB_PASSWORD`. Eso no equivale a configurar la credencial PostgreSQL de un nodo. Usa una base y un usuario independientes; migrar requiere respaldo y un procedimiento específico. No cambiamos la base interna en este laboratorio.

## 5. Configuración por variables

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-variables.webp" alt="Mapa conceptual de variables y puertos. El YAML de la ilustración es abreviado: conserva 127.0.0.1 en los ejemplos copiables." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-variables.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Mapa conceptual de variables y puertos. El YAML de la ilustración es abreviado: conserva 127.0.0.1 en los ejemplos copiables.</figcaption></figure>

`.env` suministra valores de interpolación a Compose; `.env.example` documenta las variables sin secretos; `environment` inyecta variables al proceso dentro del contenedor; `env_file` es otra forma de inyectarlas. No son equivalentes.

`${ADMINER_PORT:-8080}` significa usar 8080 si la variable está ausente o vacía. `127.0.0.1:8081:8080` publica el puerto 8080 del contenedor en el puerto 8081 del equipo local. No publicamos el servicio hacia toda la red.

## 6. Laboratorio reproducible

**Paso 1.** Desde la carpeta original, comprueba los servicios con `docker compose ps`. En Adminer observa los libros y en n8n anota los workflows publicados. Desde Docker Desktop → n8n → Inspect → Networks, revisa la red. En Files → /home/node/.n8n, observa la base SQLite sin abrirla ni modificarla.

**Paso 2.** Respalda el archivo activo (CMD de Windows):

```cmd
copy compose.yaml compose.original.yaml
```

No sustituyas un respaldo anterior sin comprobarlo. Si ya existe `.env`, conserva sus variables. Añade estas líneas tanto a `.env` como a `.env.example` (sin credenciales reales):

```dotenv
ADMINER_PORT=8081
N8N_RESTART_POLICY=unless-stopped
```

**Paso 3.** En `compose.yaml`, reemplaza solo el mapeo de Adminer:

```yaml
    ports:
      - "127.0.0.1:${ADMINER_PORT:-8080}:8080"
```

En n8n agrega `restart` al mismo nivel que `image` y `ports`:

```yaml
    restart: "${N8N_RESTART_POLICY:-no}"
```

Mantén los volúmenes, las credenciales existentes y las dependencias. `unless-stopped` reinicia el contenedor cuando sale o vuelve el motor, salvo si fue detenido explícitamente. No garantiza disponibilidad ante cualquier error.

**Paso 4.** Comprueba el puerto y valida el YAML (CMD):

```cmd
netstat -ano | findstr ":8081"
docker compose config --quiet
```

Si hay un proceso escuchando en 8081, elige un puerto libre y actualiza `.env`. Si no hay errores, aplica los cambios:

```cmd
docker compose up -d --pull never
docker compose ps
```

Usamos `--pull never` porque las imágenes ya estaban disponibles. Un `restart` simple no aplica cambios en el YAML. Compose recrea los servicios afectados conservando sus montajes. El contenedor runners de una prueba anterior está detenido; no lo eliminamos.

**Paso 5.** Verifica Docker Desktop, el nuevo puerto de Adminer y `HostConfig.RestartPolicy.Name` en Inspect de n8n. Abre Adminer en localhost:8081 (servidor `postgres`, usuario y base `biblioteca`, contraseña educativa `biblioteca_lab_2026`). Comprueba los mismos tres libros. No uses esta contraseña fuera del laboratorio.

**Paso 6.** En localhost:5678 revisa los workflows; ejecuta GET Listar libros en Postman usando la colección ya configurada.

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-crud.webp" alt="Flujo de integración simplificado. GET devolvió 200 OK; otras operaciones tienen códigos de respuesta propios." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/diagrama-crud.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Flujo de integración simplificado. GET devolvió 200 OK; otras operaciones tienen códigos de respuesta propios.</figcaption></figure>

## 7. Resultados reales del 3 de diciembre de 2026

| Evidencia | Resultado observado |
|---|---|
| Adminer | Puerto 8081 → 8080; contenedor nuevo |
| n8n | Contenedor nuevo, mismo puerto 5678; política unless-stopped |
| PostgreSQL | Mismo ID de contenedor; tres libros conservados |
| Workflows | Tres existentes; CRUD y Webhooks publicados |
| GET en Postman | 200 OK, 478 ms, test 1/1, tres libros |

La prueba demuestra el recorrido GET después del cambio, no la repetición de las diez pruebas CRUD ni un reinicio automático provocado. Los archivos `.env` y `.env.example` se observaron en VS Code; el contenido de `.env.example` no se verificó visualmente. El ejemplo descargable contiene los valores correctos.

## Mapa de continuidad de la biblioteca

No todos los apuntes usan el mismo Compose. Los puertos de la tabla son ejemplos publicados, no requisitos universales. Abre el entorno que corresponde a tu actividad y consulta sus puertos con `docker compose ps`; evita iniciar varios que compitan por el mismo puerto.

| Etapa | Fuente de verdad | Entorno y comprobación antes de avanzar |
|---|---|---|
| Apunte 13 · Subworkflows | Datos del ejemplo | Importa el flujo reutilizable antes de los flujos que lo llaman. |
| Apunte 14 · Errores | Simulador de catálogo | n8n 5678 y simulador 8081; verifica /salud. |
| Apuntes 15–17 · Acceso y paginación | Simulador protegido/paginado | n8n 5680, catálogo 8091 desde el host; usa el Compose de la variante correspondiente. |
| Apunte 18 · Eventos externos | Receptor de práctica | Editor local 5682 y proxy 8092; no exponer el editor. |
| Apuntes 19–22 · Datos persistentes | PostgreSQL de negocio | Base biblioteca, n8n 5678, Adminer 8080, postgres:5432 interno. Conserva SQL inicial y volúmenes. |
| Apuntes 24–28 · Continuidad | Misma base de negocio | Adminer puede pasar a 8081; n8n conserva 5678. Verifica el servicio GET del Apunte 28. |
| Apunte 29 · Conocimiento documental | PostgreSQL para datos/tickets; Supabase para documentos | Agrega Ollama a la red real de n8n y comprueba 768 dimensiones. Groq interpreta y la memoria guarda contexto de sesión. |

No confundas SQLite interno de n8n con PostgreSQL de la biblioteca, ni el almacén vectorial con memoria de sesión. Para comprobar nombres de servicios y puertos consulta [DNS de Docker](#/recursos/docker-red-dns). El [Apunte 29](#/c/construccion-agentes-ia-automatizacion/n8n-rag-biblioteca) incorpora una ruta desde cero y una tabla de dependencias.

## 8. Recursos y recuperación

- [Compose original](contenido/construccion-agentes-ia-automatizacion/recursos/docker-compose-avanzado/compose.original.yaml)
- [Compose modificado](contenido/construccion-agentes-ia-automatizacion/recursos/docker-compose-avanzado/compose.yaml)
- [Plantilla de variables (guardar como .env.example)](contenido/construccion-agentes-ia-automatizacion/recursos/docker-compose-avanzado/env.example)

Son recursos para el laboratorio existente: requieren `01-init.sql` y los volúmenes de ese proyecto. Para revertir, conserva una copia del Compose modificado, restaura el archivo original y ejecuta `docker compose config --quiet` seguido de `docker compose up -d --pull never`. Adminer vuelve a 8080. No uses `docker compose down -v`: eliminaría los volúmenes del proyecto. No borres la carpeta de datos.

## 9. Actividad práctica

Realiza dos cambios de configuración en tu propia instancia, documenta las variables en `.env.example` y evidencia el antes/después. Explica qué puerto es interno, qué guarda cada volumen y por qué un cambio de contenedor no equivale a una pérdida de datos. Comprueba que un workflow existente puede consultar su base de datos.

## 10. Documentación oficial

- [Docker Compose: servicios](https://docs.docker.com/reference/compose-file/services/)
- [Redes de Compose](https://docs.docker.com/compose/how-tos/networking/)
- [Orden de inicio](https://docs.docker.com/compose/how-tos/startup-order/)
- [Interpolación de variables](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/)
- [Base de datos de n8n](https://docs.n8n.io/hosting/configuration/supported-databases-settings/)

## 11. Evidencias reales del laboratorio

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/01-servicios-iniciales.webp" alt="Servicios activos antes del cambio; runners detenido." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/01-servicios-iniciales.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Servicios activos antes del cambio; runners detenido.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/02-libros-antes.webp" alt="Tres libros antes de la modificación." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/02-libros-antes.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Tres libros antes de la modificación.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/03-workflows-antes.webp" alt="Tres workflows iniciales; dos publicados." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/03-workflows-antes.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Tres workflows iniciales; dos publicados.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/04-red-interna.webp" alt="Red biblioteca-lab_default, IP interna y alias DNS." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/04-red-interna.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Red biblioteca-lab_default, IP interna y alias DNS.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/05-sqlite.webp" alt="Archivos SQLite dentro del volumen n8ndata." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/05-sqlite.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Archivos SQLite dentro del volumen n8ndata.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/06-compose-original.webp" alt="Compose original, dependencias y volúmenes." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/06-compose-original.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Compose original, dependencias y volúmenes.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/07-archivos.webp" alt="Archivos creados y respaldo del Compose. La política escrita en esta captura inicial tenía una s adicional; se corrigió antes de aplicar." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/07-archivos.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Archivos creados y respaldo del Compose. La política escrita en esta captura inicial tenía una s adicional; se corrigió antes de aplicar.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/07b-env-corregido.webp" alt="Archivo .env corregido: unless-stopped." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/07b-env-corregido.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Archivo .env corregido: unless-stopped.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/08a-puerto.webp" alt="Primer cambio: puerto parametrizado." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/08a-puerto.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Primer cambio: puerto parametrizado.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/08-compose-modificado.webp" alt="Ambos cambios aplicados al YAML." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/08-compose-modificado.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Ambos cambios aplicados al YAML.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/09-contenedores-recreados.webp" alt="Adminer y n8n recreados; PostgreSQL conserva su ID." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/09-contenedores-recreados.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Adminer y n8n recreados; PostgreSQL conserva su ID.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/10-restart.webp" alt="RestartPolicy verificada en Inspect." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/10-restart.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>RestartPolicy verificada en Inspect.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/11-libros-despues.webp" alt="Los tres libros siguen disponibles." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/11-libros-despues.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Los tres libros siguen disponibles.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/12-workflows-despues.webp" alt="Tres workflows conservados, con sus estados de publicación." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/12-workflows-despues.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>Tres workflows conservados, con sus estados de publicación.</figcaption></figure>

<figure style="position:relative;max-width:1000px;margin:18px auto 24px"><img src="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/13-postman.webp" alt="GET Listar libros: 200 OK, 478 ms, test 1/1." style="display:block;width:100%;height:auto" loading="lazy"><a href="contenido/construccion-agentes-ia-automatizacion/imagenes/docker-compose-avanzado/13-postman.webp" target="_blank" rel="noopener noreferrer">Ampliar imagen ↗</a><figcaption>GET Listar libros: 200 OK, 478 ms, test 1/1.</figcaption></figure>

